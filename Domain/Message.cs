using System;

namespace Domain
{
    public class Message
    {
        public Guid Id { get; set; }
        public Guid ConversationId { get; set; }
        public Conversation Conversation { get; set; } = default!;

        public string SenderUsername { get; set; } = default!;
        public string RecipientUsername { get; set; } = default!;
        public string Content { get; set; } = default!;

        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public DateTime? SeenAt { get; set; }
    }
}
