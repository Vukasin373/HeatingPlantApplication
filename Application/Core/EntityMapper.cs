using Application.Tickets;
using AutoMapper;
using Domain;

namespace Application.Core
{
   public class EntityMapper : Profile
    {
        public EntityMapper()
        {
            CreateMap<Ticket, TicketDto>();
            
        }
    }
}