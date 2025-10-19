using Application.Core;

namespace Application.Tickets
{
    public class TicketParams : PagingParams
    {
        public string Scope { get; set; } = "mine";   
        public string Owner { get; set; }
        public string Assignee { get; set; }
        public string Status { get; set; }          
        public string Priority { get; set; }         
        public string Search { get; set; } 

    }
}