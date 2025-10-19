export interface ConversationDto {
  id: string;
  otherUsername: string;
  lastMessage?: string | null;
  lastMessageSender?: string | null;
  lastMessageSeen: boolean;
  lastMessageAt?: string | null;
}

export interface MessageDto {
  id: string;
  conversationId: string;
  senderUsername: string;
  recipientUsername: string;
  content: string;
  sentAt: string;
  seenAt?: string | null;
}
