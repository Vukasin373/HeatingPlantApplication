import React, { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useStore } from "../../app/stores/store";
import {
  Segment,
  Grid,
  List,
  Image,
  Header,
  Button,
  Icon,
  Loader,
  Form,
  Container,
} from "semantic-ui-react";

const colors = {
  bgDark: "#0f141a",
  bgDarker: "#0b0f14",
  textLight: "#f4f6f8",
  textMuted: "#c7ced6",
  accent: "#ff6b3d",
};

const fullBleed = {
  width: "100vw",
  marginLeft: "calc(50% - 50vw)",
  marginRight: "calc(50% - 50vw)",
} as const;

const NAVBAR_H = 64; 
const FOOTER_H = 72; 

const MSG_PAGE = 30;    
const CONV_PAGE = 20;   

const parseAsUtcIfNoTz = (value?: string | null) => {
  if (!value) return null;
  const s = value.trim();
  const hasTz = /Z|[+\-]\d{2}:\d{2}$/.test(s);
  return new Date(hasTz ? s : s + "Z");
};

const fmt = (iso?: string | null) => {
  const d = parseAsUtcIfNoTz(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat("sr-RS", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Belgrade",
  }).format(d);
};

export default observer(function ChatPage() {
  const { chatStore, accountStore } = useStore();
  const { conversations, loadingList, selectedConvId, messagesByConv, loadingMessages, sending } =
    chatStore;

  const me = accountStore.user?.username ?? accountStore.user?.username;
  const [text, setText] = useState("");

  const [msgCount, setMsgCount] = useState(MSG_PAGE);
  const [convCount, setConvCount] = useState(CONV_PAGE);

  const [loadingOlderMsgs, setLoadingOlderMsgs] = useState(false);
  const [loadingMoreConvs, setLoadingMoreConvs] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const convRef = useRef<HTMLDivElement>(null);
  const keepOffsetFromBottomRef = useRef<number | null>(null);

  useEffect(() => {
    chatStore.connect();
    chatStore.loadConversations();
  }, []); 

  const msgs = selectedConvId ? messagesByConv.get(selectedConvId) ?? [] : [];
  const visibleMsgs = msgs.slice(Math.max(0, msgs.length - msgCount));
  const oldestVisibleId = visibleMsgs[0]?.id;

  const visibleConversations = conversations.slice(0, convCount);

  useEffect(() => {
    setMsgCount(MSG_PAGE);
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight; 
    });
  }, [selectedConvId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (nearBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
    if (selectedConvId) chatStore.markSeen();
  }, [selectedConvId, msgs.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || keepOffsetFromBottomRef.current == null) return;
    const offsetFromBottom = keepOffsetFromBottomRef.current;
    el.scrollTop = Math.max(0, el.scrollHeight - offsetFromBottom);
    keepOffsetFromBottomRef.current = null;
  }, [msgCount]);

  const onMsgsScroll = async () => {
    const el = scrollRef.current;
    if (!el || loadingOlderMsgs) return;

    if (el.scrollTop <= 24) {
      keepOffsetFromBottomRef.current = el.scrollHeight - el.scrollTop;

      const nextCount = Math.min(msgCount + MSG_PAGE, msgs.length || msgCount + MSG_PAGE);
      setMsgCount(nextCount);

      const csAny = chatStore as any;
      if (selectedConvId && csAny?.loadOlderMessages && oldestVisibleId) {
        try {
          setLoadingOlderMsgs(true);
          await csAny.loadOlderMessages(selectedConvId, oldestVisibleId);
        } finally {
          setLoadingOlderMsgs(false);
        }
      }
    }
  };

  const onConvsScroll = async () => {
    const el = convRef.current;
    if (!el || loadingMoreConvs) return;

    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 24;
    if (atBottom) {
      const moreLocal = Math.min(convCount + CONV_PAGE, conversations.length || convCount + CONV_PAGE);
      setConvCount(moreLocal);

      const csAny = chatStore as any;
      if (csAny?.loadMoreConversations) {
        try {
          setLoadingMoreConvs(true);
          await csAny.loadMoreConversations(conversations.length); 
        } finally {
          setLoadingMoreConvs(false);
        }
      }
    }
  };

  return (
    <>
      <div
        style={{
          ...fullBleed,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          backgroundColor: colors.bgDarker,
          paddingTop: NAVBAR_H,
          paddingBottom: FOOTER_H,
        }}
      >
        <Segment
          inverted
          vertical
          style={{
            ...fullBleed,
            flex: "1 1 auto",
            overflow: "hidden",
            backgroundColor: colors.bgDarker,
            border: "none",
            padding: 0,
          }}
        >
          <Container style={{ maxWidth: 1280, height: "100%" }}>
            <Grid stackable style={{ height: "100%", minHeight: "calc(100vh - " + (NAVBAR_H + FOOTER_H) + "px)" }}>

            <Grid.Column width={6} style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
  <div
    style={{
      background: colors.bgDark,
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      padding: 12,
      display: "flex",
      flexDirection: "column",
      height: "100%",
      minHeight: "100%",  
    }}
  >
                  <Header as="h3" style={{ color: colors.textLight, marginTop: 4, marginBottom: 8 }}>
                    <Icon name="chat" style={{ color: colors.accent }} /> Razgovori
                  </Header>

                  {loadingList ? (
                    <Loader active inline="centered" inverted />
                  ) : (
                    <div
                      ref={convRef}
                      onScroll={onConvsScroll}
                      style={{ overflowY: "auto", flex: 1, minHeight: 0 }}
                    >
                      <List divided relaxed>
                        {visibleConversations.map((c) => (
                          <List.Item
                            key={c.id}
                            style={{
                              background:
                                selectedConvId === c.id ? "rgba(255,255,255,0.06)" : "transparent",
                              borderRadius: 8,
                              padding: 12,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                            onClick={() => {
                              setMsgCount(MSG_PAGE); 
                              chatStore.openById(c.id);
                            }}
                          >
                            <Image avatar src="/user.png" />
                            <List.Content style={{ width: "100%" }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "baseline",
                                  gap: 10,
                                }}
                              >
                                <List.Header style={{ color: colors.textLight, fontWeight: 700 }}>
                                  {c.otherUsername}
                                </List.Header>
                                <span style={{ color: colors.textMuted, fontSize: 12 }}>
                                  {fmt(c.lastMessageAt)}
                                </span>
                              </div>
                             <List.Description
                              style={{
                                color: colors.textMuted,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {c.lastMessage
                                ? c.lastMessage.length > 40
                                  ? c.lastMessage.substring(0, 40) + "..."
                                  : c.lastMessage
                                : "-"}
                            </List.Description>
                            </List.Content>
                          </List.Item>
                        ))}
                      </List>
                      {(loadingMoreConvs || convCount < (conversations?.length || 0)) && (
                        <div style={{ padding: 8, display: "flex", justifyContent: "center" }}>
                          {loadingMoreConvs ? (
                            <Loader active inline inverted size="small" />
                          ) : (
                            <span style={{ color: colors.textMuted, fontSize: 12 }}>
                              Skrolujte dole za starije razgovore…
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Grid.Column>

              <Grid.Column width={10} style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
  <div
    style={{
      background: colors.bgDark,
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      padding: 12,
      display: "flex",
      flexDirection: "column",
      height: "100%",
      minHeight: "100%",  
    }}
  >
                  <div
                    ref={scrollRef}
                    onScroll={onMsgsScroll}
                    style={{
                      flex: "1 1 auto",
                      overflowY: "auto",
                      padding: 12,
                      background: colors.bgDarker,
                      borderRadius: 8,
                      marginBottom: 12,
                      minHeight: 0,
                    }}
                  >
                    {!selectedConvId ? (
                      <div style={{ color: colors.textMuted }}>Izaberite razgovor sa leve strane.</div>
                    ) : loadingMessages ? (
                      <Loader active inline="centered" inverted />
                    ) : (
                      <>
                        {loadingOlderMsgs ? (
                          <div style={{ display: "flex", justifyContent: "center", paddingBottom: 8 }}>
                            <Loader active inline inverted size="small" />
                          </div>
                        ) : (
                          msgs.length > visibleMsgs.length && (
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                paddingBottom: 8,
                                color: colors.textMuted,
                                fontSize: 12,
                              }}
                            >
                              Skrolujte nagore za starije poruke…
                            </div>
                          )
                        )}

                        {visibleMsgs.map((m) => {
                          const mine =
                            (m.senderUsername || "").toLowerCase() === (me || "").toLowerCase();
                          const sentTime = new Intl.DateTimeFormat("sr-RS", {
                            timeStyle: "short",
                            timeZone: "Europe/Belgrade",
                          }).format(parseAsUtcIfNoTz(m.sentAt)!);

                          return (
                            <div
                              key={m.id}
                              style={{
                                display: "flex",
                                justifyContent: mine ? "flex-end" : "flex-start",
                                marginBottom: 10,
                                paddingLeft: 6,
                                paddingRight: 6,
                              }}
                            >
                              <div
                                style={{
                                  maxWidth: "74%",
                                  padding: "10px 14px",
                                  background: mine ? colors.accent : "rgba(255,255,255,0.06)",
                                  color: mine ? "#0b0f14" : colors.textLight,
                                  borderRadius: 12,
                                  borderTopRightRadius: mine ? 4 : 12,
                                  borderTopLeftRadius: mine ? 12 : 4,
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                                }}
                                title={fmt(m.sentAt) + (m.seenAt ? " • viđeno" : "")}
                              >
                                <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                                <div
                                  style={{
                                    fontSize: 11,
                                    opacity: 0.8,
                                    marginTop: 6,
                                    display: "flex",
                                    gap: 6,
                                    alignItems: "center",
                                    justifyContent: mine ? "flex-end" : "flex-start",
                                  }}
                                >
                                  {!mine && <Icon name="user" size="small" style={{ margin: 0 }} />}
                                  <span>{sentTime}</span>
                                  {mine && (
                                    <Icon
                                      name={m.seenAt ? "check circle" : "check"}
                                      size="small"
                                      style={{ margin: 0 }}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </div>

                  <Form
                    onSubmit={async () => {
                      if (!text.trim()) return;
                      await chatStore.send(text);
                      setText("");
                      requestAnimationFrame(() => {
                        const el = scrollRef.current;
                        if (el) el.scrollTop = el.scrollHeight;
                      });
                    }}
                    style={{ display: "flex", gap: 10, alignItems: "flex-end" }}
                  >
                    <Form.TextArea
                      value={text}
                      onChange={(_, data) => setText(String(data.value || ""))}
                      rows={3}
                      placeholder="Napišite poruku…"
                      onKeyDown={async (e: any) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          if (text.trim()) {
                            await chatStore.send(text);
                            setText("");
                            requestAnimationFrame(() => {
                              const el = scrollRef.current;
                              if (el) el.scrollTop = el.scrollHeight;
                            });
                          }
                        }
                      }}
                      style={{
                        flex: 1,
                        resize: "vertical",
                        background: "rgba(255,255,255,0.06)",
                        color: colors.textLight,
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: 10,
                        padding: 12,
                        minHeight: 72,
                      }}
                    />
                    <Button
                      type="submit"
                      loading={sending}
                      style={{
                        background: colors.accent,
                        color: "#0b0f14",
                        height: 44,
                        alignSelf: "center",
                        minWidth: 120,
                        fontWeight: 700,
                      }}
                    >
                      <Icon name="send" /> Pošalji
                    </Button>
                  </Form>
                </div>
              </Grid.Column>
            </Grid>
          </Container>
        </Segment>
      </div>

      <Segment
        inverted
        vertical
        style={{ ...fullBleed, padding: "2.2em 0", backgroundColor: colors.bgDarker }}
      >
        <Container>
          <Grid stackable>
            <Grid.Row columns={2}>
              <Grid.Column>
                <Header as="h4" inverted>
                  <Icon name="fire" style={{ color: colors.accent }} />
                  <Header.Content>Toplana Niš</Header.Content>
                </Header>
                <p style={{ color: colors.textMuted }}>
                  Platforma za prijavu kvarova i praćenje intervencija na mreži daljinskog grejanja.
                </p>
              </Grid.Column>
              <Grid.Column textAlign="right">
                <span style={{ color: colors.textMuted }}>
                  © {new Date().getFullYear()} Toplana Niš
                </span>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
      </Segment>
    </>
  );
});
