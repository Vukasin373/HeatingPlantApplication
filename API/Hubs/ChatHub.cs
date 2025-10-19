using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Chat;
using Application.Interfaces;
using Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace API.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly DataContext _context;
        private readonly ICurrentUser _current;

        public ChatHub(DataContext context, ICurrentUser current)
        {
            _context = context;
            _current = current;
        }

        private string Me => _current.GetUsername();
        private string UserGroup(string username) => $"user:{username}";

        public async Task JoinUserGroup()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, UserGroup(Me));
        }

        public async Task JoinConversation(Guid conversationId)
        {
            var allowed = await _context.Conversations
                .AnyAsync(c => c.Id == conversationId && (c.UserA == Me || c.UserB == Me));
            if (!allowed) throw new HubException("Forbidden");

            await Groups.AddToGroupAsync(Context.ConnectionId, conversationId.ToString());
        }

        public async Task LeaveConversation(Guid conversationId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, conversationId.ToString());
        }

        public async Task<MessageDto> SendMessage(Guid conversationId, string content)
        {
            if (string.IsNullOrWhiteSpace(content)) throw new HubException("Empty message.");

            var conv = await _context.Conversations.FirstOrDefaultAsync(c => c.Id == conversationId);
            if (conv == null || (conv.UserA != Me && conv.UserB != Me)) throw new HubException("Forbidden");

            var recipient = conv.UserA == Me ? conv.UserB : conv.UserA;

            var msg = new Message
            {
                ConversationId = conversationId,
                SenderUsername = Me,
                RecipientUsername = recipient,
                Content = content.Trim()
            };

            _context.Messages.Add(msg);
            conv.LastMessageAt = msg.SentAt;
            await _context.SaveChangesAsync();
            var dto = new MessageDto(msg.Id, msg.ConversationId, msg.SenderUsername, msg.RecipientUsername, msg.Content, msg.SentAt, msg.SeenAt);
            await Clients.Group(conversationId.ToString()).SendAsync("MessageReceived", dto);
            var bumpPayload = new
            {
                conversationId = conversationId,
                content = msg.Content,
                senderUsername = msg.SenderUsername,
                sentAt = msg.SentAt
            };
            await Clients.Group(UserGroup(recipient)).SendAsync("MessageArrived", bumpPayload);
            await Clients.Group(UserGroup(Me)).SendAsync("MessageArrived", bumpPayload);

            return dto;
        }

        public async Task MarkSeen(Guid conversationId)
        {
            var conv = await _context.Conversations.FirstOrDefaultAsync(c => c.Id == conversationId);
            if (conv == null || (conv.UserA != Me && conv.UserB != Me)) throw new HubException("Forbidden");

            var now = DateTime.UtcNow;
            var updated = await _context.Messages
                .Where(m => m.ConversationId == conversationId && m.RecipientUsername == Me && m.SeenAt == null)
                .ExecuteUpdateAsync(up => up.SetProperty(m => m.SeenAt, now));

            if (updated > 0)
            {
                await Clients.Group(conversationId.ToString()).SendAsync("SeenUpdated", new {
                    ConversationId = conversationId,
                    SeenAt = now,
                    User = Me
                });

                var gA = UserGroup(conv.UserA);
                var gB = UserGroup(conv.UserB);
                await Clients.Group(gA).SendAsync("ConversationSeen", new { conversationId, by = Me, seenAt = now });
                await Clients.Group(gB).SendAsync("ConversationSeen", new { conversationId, by = Me, seenAt = now });
            }
        }
    }
}
