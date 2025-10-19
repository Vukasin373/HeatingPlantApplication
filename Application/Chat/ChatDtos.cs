using System;

namespace Application.Chat
{
    public record ConversationDto(
        Guid Id,
        string OtherUsername,
        string LastMessage,
        string LastMessageSender,
        bool LastMessageSeen,
        DateTime? LastMessageAt
    );

    public record MessageDto(
        Guid Id,
        Guid ConversationId,
        string SenderUsername,
        string RecipientUsername,
        string Content,
        DateTime SentAt,
        DateTime? SeenAt
    );

    public record EnsureConversationRequest(string OtherUsername);
    public record SendMessageRequest(string Content);
}
