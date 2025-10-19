using System.Net;
using System.Net.Mail;
using Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace API.Services
{
    public class EmailSender : IEmailSender
    {
        private readonly IConfiguration _config;
        public EmailSender(IConfiguration config) => _config = config;

        private (string host, int port, string user, string pass, string fromName, bool ssl) Read()
        {
            var s = _config.GetSection("Smtp");
            return (
                s.GetValue<string>("Host"),
                s.GetValue<int>("Port"),
                s.GetValue<string>("User"),
                s.GetValue<string>("Pass"),
                s.GetValue<string>("FromName") ?? "Notifier",
                s.GetValue<bool>("EnableSsl")
            );
        }

        public Task SendAsync(string toEmail, string fromEmail, string subject, string htmlBody, CancellationToken ct = default)
            => SendManyAsync(new[] { toEmail }, fromEmail, subject, htmlBody, ct);

        public async Task SendManyAsync(IEnumerable<string> toEmails, string fromEmail, string subject, string htmlBody, CancellationToken ct = default)
        {
            var (host, port, user, pass, fromName, ssl) = Read();

            using var message = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            foreach (var e in toEmails.Distinct().Where(x => !string.IsNullOrWhiteSpace(x)))
                message.To.Add(new MailAddress(e));

            using var client = new SmtpClient(host, port)
            {
                EnableSsl = ssl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false,
                Credentials = new NetworkCredential(user, pass)
            };

            await client.SendMailAsync(message);
        }
    }
}
