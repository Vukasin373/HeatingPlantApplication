namespace Application.Interfaces
{
    public interface IEmailSender
    {
        Task SendAsync(string toEmail, string fromEmail, string subject, string htmlBody, CancellationToken ct = default);
        Task SendManyAsync(IEnumerable<string> toEmails, string fromEmail, string subject, string htmlBody, CancellationToken ct = default);
    }
}