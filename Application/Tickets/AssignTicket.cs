using Application.Core;
using Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Tickets
{
    public class AssignTicket
    {
        public class Command : IRequest<Result<Unit>>
        {
            public Guid TicketId { get; set; }
            public string AssigneeUsername { get; set; }
        }

        public class Handler : IRequestHandler<Command, Result<Unit>>
        {
            private readonly DataContext _context;
            private readonly ICurrentUser _currentUser;
            private readonly IEmailSender _email;

            public Handler(DataContext context, IEmailSender email, ICurrentUser currentUser)
            {
                _context = context;
                _email = email;
                _currentUser = currentUser;
            }

            public async Task<Result<Unit>> Handle(Command r, CancellationToken ct)
            {
                var ticket = await _context.Tickets
                    .FirstOrDefaultAsync(t => t.Id == r.TicketId, ct);

                if (ticket == null) return Result<Unit>.Failure("Ticket not found");

                ticket.AssigneeUsername = r.AssigneeUsername;
                ticket.Status = "InProgress";

                var ok = await _context.SaveChangesAsync(ct) > 0;
                if (!ok) return Result<Unit>.Failure("Failed assigning ticket");

                var techEmail = await _context.Users
                    .Where(u => u.UserName == r.AssigneeUsername)
                    .Select(u => u.Email)
                    .FirstOrDefaultAsync(ct);

                var ticketOwnerEmail = await _context.Users
                    .Where(u => u.UserName == ticket.OwnerUsername)
                    .Select(u => u.Email)
                    .FirstOrDefaultAsync(ct);

                if (!string.IsNullOrEmpty(techEmail))
                {
                    var subject = $"[Toplana] Novi tiket dodeljen: {ticket.Subject}";

                    var body = $@"
<table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""background:#f5f7fb;padding:24px 0;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;"">
  <tr>
    <td align=""center"">
      <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""640"" style=""max-width:640px;background:#ffffff;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,0.06);overflow:hidden;border:1px solid #eef1f6;"">
        <tr>
          <td style=""padding:24px 28px;border-bottom:1px solid #eef1f6;background:#0f172a;color:#ffffff;"">
            <div style=""font-size:14px;opacity:.85;margin-bottom:6px;"">Toplana • Service Desk</div>
            <div style=""font-size:20px;font-weight:700;line-height:1.3;"">Dodeljen vam je novi tiket</div>
          </td>
        </tr>

        <tr>
          <td style=""padding:24px 28px;"">
            <div style=""font-size:15px;color:#0f172a;margin:0 0 16px 0;"">
              Poštovani, dodeljen vam je novi tiket od korisnika <b>{HtmlSafe(ticket.OwnerUsername)}</b>.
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
              Molimo vas da što pre obradite ovaj tiket i kontaktirate korisnika po potrebi.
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

                    await _email.SendAsync(techEmail, _currentUser.GetEmail(), subject, body, ct);
                }

                if (!string.IsNullOrEmpty(ticketOwnerEmail))
                {
                    var subjectOwner = $"[Toplana] Vaš tiket je dodeljen tehničaru: {ticket.Subject}";

                    var bodyOwner = $@"
<table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""background:#f5f7fb;padding:24px 0;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;"">
  <tr>
    <td align=""center"">
      <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""640"" style=""max-width:640px;background:#ffffff;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,0.06);overflow:hidden;border:1px solid #eef1f6;"">
        <tr>
          <td style=""padding:24px 28px;border-bottom:1px solid #eef1f6;background:#0f172a;color:#ffffff;"">
            <div style=""font-size:14px;opacity:.85;margin-bottom:6px;"">Toplana • Service Desk</div>
            <div style=""font-size:20px;font-weight:700;line-height:1.3;"">Vaš tiket je dodeljen</div>
          </td>
        </tr>

        <tr>
          <td style=""padding:24px 28px;"">
            <div style=""font-size:15px;color:#0f172a;margin:0 0 16px 0;"">
              Poštovani,
              vaš zahtev je uspešno dodeljen tehničaru <b>{HtmlSafe(r.AssigneeUsername)}</b>.
              Tehničar će vas kontaktirati u najkraćem roku putem aplikacije ili telefonom, po potrebi.
            </div>

            <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""border-collapse:separate;border-spacing:0 10px;font-size:14px;color:#0f172a;"">
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Predmet</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Subject)}</td>
              </tr>
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Dodeljeni tehničar</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(r.AssigneeUsername)}</td>
              </tr>
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Status</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">Dodeljeno</td>
              </tr>
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Adresa</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Address)}</td>
              </tr>
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;""><b>Kontakt telefon</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;"">{HtmlSafe(ticket.Phone)}</td>
              </tr>
              <tr>
                <td style=""width:180px;padding:10px 12px;background:#f8fafc;border-radius:8px 0 0 8px;color:#334155;vertical-align:top;""><b>Opis</b></td>
                <td style=""padding:10px 12px;background:#f8fafc;border-radius:0 8px 8px 0;white-space:pre-wrap;"">{HtmlSafe(ticket.Description)}</td>
              </tr>
            </table>

            <div style=""margin-top:22px;padding:12px 14px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;color:#334155;font-size:13px;"">
              Nije potrebno da odgovarate na ovu poruku. Ukoliko je potrebna dopuna informacija, tehničar će vas kontaktirati.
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

                    await _email.SendAsync(ticketOwnerEmail, _currentUser.GetEmail(), subjectOwner, bodyOwner, ct);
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
