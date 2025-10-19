import { makeAutoObservable, runInAction } from "mobx";
import agent from "../api/agent";
import { ConversationDto, MessageDto } from "../domain/chat";
import * as signalR from "@microsoft/signalr";
import AccountStore from "./accountStore";
import CommonStore from "./commonStore";

const HUB_URL = "http://localhost:5102/hubs/chat";

export default class ChatStore {
  private accountStore: AccountStore;
  private commonStore: CommonStore;

  conversations: ConversationDto[] = [];
  messagesByConv = new Map<string, MessageDto[]>();
  selectedConvId: string | null = null;

  loadingList = false;
  loadingMessages = false;
  sending = false;
  connecting = false;

  hub?: signalR.HubConnection;

  constructor(commonStore: CommonStore, accountStore: AccountStore) {
    makeAutoObservable(this);
    this.commonStore = commonStore;
    this.accountStore = accountStore;
  }

  private get token() {
    return this.commonStore.token;
  }
  private get me() {
    return this.accountStore.user?.username ?? this.accountStore.user?.username;
  }

  get unreadTotal() {
    const me = this.accountStore.user?.username ?? this.accountStore.user?.username;
    return this.conversations.reduce((acc, c) => {
      if (c.lastMessage && c.lastMessageSender !== me && !c.lastMessageSeen) return acc + 1;
      return acc;
    }, 0);
  }

  private ensureConnection = async () => {
    if (!this.hub) return;

    if (this.hub.state === signalR.HubConnectionState.Connected) return;

    if (this.hub.state === signalR.HubConnectionState.Disconnected) {
      await this.hub.start();
      try { await this.hub.invoke("JoinUserGroup"); } catch { /* ignore */ }
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const start = Date.now();
      const timer = window.setInterval(async () => {
        if (!this.hub) {
          window.clearInterval(timer);
          reject(new Error("Hub instance missing"));
          return;
        }
        if (this.hub.state === signalR.HubConnectionState.Connected) {
          window.clearInterval(timer);
          try { await this.hub.invoke("JoinUserGroup"); } catch { /* ignore */ }
          resolve();
          return;
        }
        if (Date.now() - start > 10000) {
          window.clearInterval(timer);
          reject(new Error("Timeout waiting for SignalR to connect"));
        }
      }, 50);
    });
  };

  connect = async () => {
    if (!this.token) return;

    if (!this.hub) {
      this.connecting = true;
      try {
        this.hub = new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, {
            accessTokenFactory: () => this.token as string,
            withCredentials: true,
          })
          .withAutomaticReconnect()
          .build();

        this.hub.on("MessageReceived", (msg: MessageDto) => {
          runInAction(() => {
            const arr = this.messagesByConv.get(msg.conversationId) ?? [];
            arr.push(msg);
            this.messagesByConv.set(msg.conversationId, arr);

            const conv = this.conversations.find(c => c.id === msg.conversationId);
            if (conv) {
              conv.lastMessage = msg.content;
              conv.lastMessageSender = msg.senderUsername;
              conv.lastMessageAt = msg.sentAt;
              conv.lastMessageSeen = !!msg.seenAt;
            }
          });

          if (this.selectedConvId === msg.conversationId) {
            this.markSeen().catch(() => {/* ignore */});
          }
        });

        this.hub.on("SeenUpdated", (payload: { conversationId: string; seenAt: string; user: string }) => {
          runInAction(() => {
            const arr = this.messagesByConv.get(payload.conversationId);
            if (arr && arr.length) {
              for (const m of arr) {
                if (!m.seenAt && (m.recipientUsername || "").toLowerCase() === (payload.user || "").toLowerCase()) {
                  (m as any).seenAt = payload.seenAt as any;
                }
              }
              this.messagesByConv.set(payload.conversationId, arr);
            }

            const conv = this.conversations.find(c => c.id === payload.conversationId);
            if (conv) {
              const lastWasToUser = (conv.lastMessageSender || "").toLowerCase() !== (payload.user || "").toLowerCase();
              if (lastWasToUser) conv.lastMessageSeen = true;
            }
          });
        });

        this.hub.on("MessageArrived", (payload: {
          conversationId: string;
          content: string;
          senderUsername: string;
          sentAt: string;
        }) => {
          runInAction(() => {
            const conv = this.conversations.find(c => c.id === payload.conversationId);
            if (conv) {
              conv.lastMessage = payload.content;
              conv.lastMessageSender = payload.senderUsername;
              conv.lastMessageAt = payload.sentAt as any;
              conv.lastMessageSeen = false;
              this.conversations = [
                conv,
                ...this.conversations.filter(c => c.id !== conv.id),
              ];
            }
          });
        });

        this.hub.on("ConversationSeen", (payload: {
          conversationId: string;
          by: string;
          seenAt: string;
        }) => {
          runInAction(() => {
            const conv = this.conversations.find(c => c.id === payload.conversationId);
            if (conv) {
              const lastWasToReader = (conv.lastMessageSender || "").toLowerCase() !== (payload.by || "").toLowerCase();
              if (lastWasToReader) conv.lastMessageSeen = true;
            }
          });
        });

        this.hub.onreconnected(async () => {
          try { await this.hub!.invoke("JoinUserGroup"); } catch { /* ignore */ }
          if (this.selectedConvId) {
            try { await this.join(this.selectedConvId); } catch { /* ignore */ }
          }
        });
      } finally {
        runInAction(() => (this.connecting = false));
      }
    }

    await this.ensureConnection();
    try { await this.hub!.invoke("JoinUserGroup"); } catch { /* ignore */ }
  };

  loadConversations = async () => {
    this.loadingList = true;
    try {
      const res = await agent.Chat.list();
      runInAction(() => (this.conversations = res));
    } finally {
      runInAction(() => (this.loadingList = false));
    }
  };

  ensureAndOpen = async (otherUsername: string) => {
    await this.connect();
    const conv = await agent.Chat.ensure(otherUsername);
    runInAction(() => {
      const exists = this.conversations.find(c => c.id === conv.id);
      if (!exists) this.conversations.unshift(conv);
      this.selectedConvId = conv.id;
    });
    await this.join(conv.id);
    await this.loadMessages(conv.id);
    this.markSeen().catch(() => {/* ignore */});
  };

  join = async (conversationId: string) => {
    await this.connect();
    await this.ensureConnection();
    await this.hub!.invoke("JoinConversation", conversationId);
  };

  loadMessages = async (conversationId: string) => {
    this.loadingMessages = true;
    try {
      const msgs = await agent.Chat.messages(conversationId);
      runInAction(() => this.messagesByConv.set(conversationId, msgs));
    } finally {
      runInAction(() => (this.loadingMessages = false));
    }
  };

  openById = async (conversationId: string) => {
    await this.connect();
    this.selectedConvId = conversationId;
    await this.join(conversationId);
    if (!this.messagesByConv.has(conversationId)) await this.loadMessages(conversationId);
    this.markSeen().catch(() => {/* ignore */});
  };

  send = async (content: string) => {
    if (!this.selectedConvId || !content.trim()) return;
    this.sending = true;
    try {
      await this.ensureConnection();
      await this.hub!.invoke("SendMessage", this.selectedConvId, content.trim());
    } finally {
      runInAction(() => (this.sending = false));
    }
  };

  markSeen = async () => {
    if (!this.selectedConvId) return;
    const convId = this.selectedConvId;

    const conv = this.conversations.find(c => c.id === convId);
    if (conv && conv.lastMessageSender && conv.lastMessageSender !== this.me) {
      conv.lastMessageSeen = true;
    }
    const arr = this.messagesByConv.get(convId);
    if (arr && arr.length) {
      const me = (this.me || "").toLowerCase();
      const nowIso = new Date().toISOString();
      for (const m of arr) {
        if (!m.seenAt && (m.recipientUsername || "").toLowerCase() === me) {
          (m as any).seenAt = nowIso as any;
        }
      }
      this.messagesByConv.set(convId, arr);
    }

    try {
      await this.ensureConnection();
      await this.hub!.invoke("MarkSeen", convId);
    } catch { /* ignore */ }

    try {
      await agent.Chat.markSeen(convId);
    } catch { /* ignore */ }
  };
}
