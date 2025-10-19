namespace Application.Tickets
{
    public class TicketDto
    {
        public Guid Id { get; set; }
        public string Subject { get; set; } = "";
        public string Description { get; set; } = "";
        public string Address { get; set; } = "";
        public string Phone { get; set; } = "";
        public string Priority { get; set; } = "";
        public string Status { get; set; } = "";
        public DateTime CreatedAt { get; set; }
        public string OwnerUsername { get; set; } = "";
        public string AssigneeUsername { get; set; }
        public string ImageUrl { get; set; }
        public string OwnerAvatarUrl { get; set; }
    }
}