namespace Domain
{
    public class Ticket
    {
        public Guid Id { get; set; }
        public string Subject { get; set; } = "";
        public string Description { get; set; } = "";
        public string Address { get; set; } = "";
        public string Phone { get; set; } = "";
        public string Priority { get; set; } = "Low";      
        public string Status { get; set; } = "Open";       
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string OwnerUsername { get; set; } = "";    
        public string AssigneeUsername { get; set; }      
        public string ImageUrl { get; set; }               

        public string OwnerAvatarUrl { get; set; }
    }
}