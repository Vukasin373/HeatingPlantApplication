using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Chat;
using Application.Interfaces;
using Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ConversationsController : ControllerBase
    {
        private readonly DataContext _context;
        private readonly ICurrentUser _current;

        public ConversationsController(DataContext context, ICurrentUser current)
        {
            _context = context;
            _current = current;
        }

        private string Me => _current.GetUsername();

        [HttpGet]
        public async Task<ActionResult<ConversationDto[]>> List()
        {
            var q = from c in _context.Conversations
                    where c.UserA == Me || c.UserB == Me
                    select new
                    {
                        c.Id,
                        Other = c.UserA == Me ? c.UserB : c.UserA,
                        Last = c.Messages.OrderByDescending(m => m.SentAt).FirstOrDefault()
                    };

            var data = await q
                .OrderByDescending(x => x.Last != null ? x.Last.SentAt : DateTime.MinValue)
                .Select(x => new ConversationDto(
                    x.Id,
                    x.Other,
                    x.Last != null ? x.Last.Content : null,
                    x.Last != null ? x.Last.SenderUsername : null,
                    x.Last != null && x.Last.SeenAt != null,
                    x.Last != null ? x.Last.SentAt : (DateTime?)null
                ))
                .ToArrayAsync();

            return Ok(data);
        }

        [HttpPost("ensure")]
        public async Task<ActionResult<ConversationDto>> Ensure([FromBody] EnsureConversationRequest req)
        {
            var other = req.OtherUsername?.Trim();
            if (string.IsNullOrWhiteSpace(other) || other.Equals(Me, StringComparison.OrdinalIgnoreCase))
                return BadRequest("Invalid user.");

            var a = string.Compare(Me, other, StringComparison.OrdinalIgnoreCase) <= 0 ? Me : other!;
            var b = a == Me ? other! : Me;

            var conv = await _context.Conversations.FirstOrDefaultAsync(c => c.UserA == a && c.UserB == b);
            if (conv == null)
            {
                conv = new Conversation { UserA = a, UserB = b };
                _context.Conversations.Add(conv);
                await _context.SaveChangesAsync();
            }

            var last = await _context.Messages
                .Where(m => m.ConversationId == conv.Id)
                .OrderByDescending(m => m.SentAt)
                .FirstOrDefaultAsync();

            var otherResolved = conv.UserA == Me ? conv.UserB : conv.UserA;

            return Ok(new ConversationDto(
                conv.Id,
                otherResolved,
                last?.Content,
                last?.SenderUsername,
                last?.SeenAt != null,
                last?.SentAt
            ));
        }

        [HttpGet("{id:guid}/messages")]
        public async Task<ActionResult<MessageDto[]>> Messages([FromRoute] Guid id)
        {
            var conv = await _context.Conversations.FirstOrDefaultAsync(c => c.Id == id);
            if (conv == null || (conv.UserA != Me && conv.UserB != Me)) return Forbid();

            var msgs = await _context.Messages
                .Where(m => m.ConversationId == id)
                .OrderByDescending(m => m.SentAt)
                .Take(50)
                .OrderBy(m => m.SentAt)
                .Select(m => new MessageDto(m.Id, m.ConversationId, m.SenderUsername, m.RecipientUsername, m.Content, m.SentAt, m.SeenAt))
                .ToArrayAsync();

            return Ok(msgs);
        }

        [HttpPost("{id:guid}/seen")]
        public async Task<IActionResult> Seen([FromRoute] Guid id)
        {
            var conv = await _context.Conversations.FirstOrDefaultAsync(c => c.Id == id);
            if (conv == null || (conv.UserA != Me && conv.UserB != Me)) return Forbid();

            var now = DateTime.UtcNow;
            await _context.Messages
                .Where(m => m.ConversationId == id && m.RecipientUsername == Me && m.SeenAt == null)
                .ExecuteUpdateAsync(up => up.SetProperty(m => m.SeenAt, now));

            return Ok();
        }
    }
}
