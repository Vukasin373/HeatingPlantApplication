using Application.Core;
using Application.Interfaces;
using Domain;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Tickets
{
    public class CreateTicket
    {
        public class Command : IRequest<Result<Unit>>
        {
            public string Subject { get; set; }
            public string Description { get; set; }
            public string Address { get; set; }
            public string Phone { get; set; }
            public string Priority { get; set; } = "Low";
            public IFormFile Photo { get; set; }
        }

        public class CommandValidator : AbstractValidator<Command>
        {
            public CommandValidator()
            {
                RuleFor(x => x.Subject).NotEmpty().MaximumLength(120);
                RuleFor(x => x.Description).NotEmpty();
                RuleFor(x => x.Address).NotEmpty();
                RuleFor(x => x.Phone).NotEmpty();
                RuleFor(x => x.Priority).NotEmpty();
            }
        }

        public class Handler : IRequestHandler<Command, Result<Unit>>
        {
            private readonly DataContext _context;
            private readonly ICurrentUser _currentUser;
            private readonly IEmailSender _email;
            private readonly IWebHostEnvironment _env;

            public Handler(DataContext context, ICurrentUser currentUser, IEmailSender email, IWebHostEnvironment env)
            {
                _context = context;
                _currentUser = currentUser;
                _email = email;
                _env = env;
            }

            public async Task<Result<Unit>> Handle(Command r, CancellationToken ct)
            {
                var ticket = new Ticket
                {
                    Subject = r.Subject,
                    Description = r.Description,
                    Address = r.Address,
                    Phone = r.Phone,
                    Priority = r.Priority,
                    Status = "Open",
                    OwnerUsername = _currentUser.GetUsername()
                };

                if (r.Photo != null && r.Photo.Length > 0)
                {
                    using (var ms = new MemoryStream())
                    {
                        await r.Photo.CopyToAsync(ms);
                        var imageData = ms.ToArray();
                        var base64String = Convert.ToBase64String(imageData);
                        ticket.ImageUrl = base64String;
                    }
                }

                _context.Tickets.Add(ticket);
                var success = await _context.SaveChangesAsync(ct) > 0;
                if (!success) return Result<Unit>.Failure("Failed creating ticket");

                var adminEmails = await _context.Users
                    .Where(u => u.Role == "Administrator" && !string.IsNullOrEmpty(u.Email))
                    .Select(u => u.Email)
                    .ToListAsync(ct);

                try
                {
                    if (adminEmails.Count > 0)
                    {
                        var subject = $"[Toplana] Novi tiket: {ticket.Subject}";
                        var body = $@"
<table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""background:#f5f7fb;padding:24px 0;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;"">
  <tr>
    <td align=""center"">
      <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""640"" style=""max-width:640px;background:#ffffff;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,0.06);overflow:hidden;border:1px solid #eef1f6;"">
        <tr>
          <td style=""padding:24px 28px;border-bottom:1px solid #eef1f6;background:#0f172a;color:#ffffff;"">
            <div style=""font-size:14px;opacity:.85;margin-bottom:6px;"">Toplana • Service Desk</div>
            <div style=""font-size:20px;font-weight:700;line-height:1.3;"">Kreiran je novi tiket</div>
          </td>
        </tr>

        <tr>
          <td style=""padding:24px 28px;"">
            <div style=""font-size:15px;color:#0f172a;margin:0 0 16px 0;"">
              Pozdrav, <b>operateri</b> - kreiran je novi tiket od
              <b>{HtmlSafe(ticket.OwnerUsername)}</b>. Ispod su detalji.
            </div>

            <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""border-collapse:separate;border-spacing:0 10px;font-size:14px;color:#0f172a;"">
              <tr>
                <td style=""width:160px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Predmet</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Subject)}</td>
              </tr>
              <tr>
                <td style=""width:160px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Adresa</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Address)}</td>
              </tr>
              <tr>
                <td style=""width:160px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Telefon</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Phone)}</td>
              </tr>
              <tr>
                <td style=""width:160px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;vertical-align:top;""><b>Opis</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;white-space:pre-wrap;"">{HtmlSafe(ticket.Description)}</td>
              </tr>
            </table>

            <div style=""margin-top:22px;padding:12px 14px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;color:#334155;font-size:13px;"">
              Molimo da preuzmete slučaj i obavestite korisnika po potrebi.
            </div>
          </td>
        </tr>

        <tr>
          <td style=""padding:18px 28px;border-top:1px solid #eef1f6;background:#fafafa;color:#64748b;font-size:12px;"">
            Ovu poruku je automatski poslao sistem prijave kvarova. Ne odgovarajte direktno na ovaj email.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>";
                        await _email.SendManyAsync(adminEmails, _currentUser.GetEmail(), subject, body, ct);
                    }
                }
                catch
                {
                }

                return Result<Unit>.Success(Unit.Value);
            }

            private static string HtmlSafe(string input)
            {
                if (string.IsNullOrEmpty(input)) return string.Empty;
                return input
                    .Replace("&", "&amp;")
                    .Replace("<", "&lt;")
                    .Replace(">", "&gt;")
                    .Replace("\"", "&quot;")
                    .Replace("'", "&#39;");
            }
        }
    }
}
