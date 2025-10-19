using Application.Core;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Tickets
{
    public class ListTickets
    {
        public class Query : IRequest<Result<PagedList<TicketDto>>>
        {
            public TicketParams Params { get; set; } = new();
        }

        public class Handler : IRequestHandler<Query, Result<PagedList<TicketDto>>>
        {
            private readonly DataContext _context;
            private readonly IMapper _mapper;
            public Handler(DataContext context, IMapper mapper)
            {
                _context = context;
                _mapper = mapper;
            }

            public async Task<Result<PagedList<TicketDto>>> Handle(Query request, CancellationToken ct)
            {
                var p = request.Params ?? new TicketParams();
                var q = _context.Tickets.AsQueryable();

                switch ((p.Scope ?? "mine").ToLowerInvariant())
                {
                    case "all":
                        break;
                    case "assigned":
                        q = string.IsNullOrWhiteSpace(p.Assignee) ? q.Where(_ => false) : q.Where(t => t.AssigneeUsername == p.Assignee);
                        break;
                    default: 
                        q = string.IsNullOrWhiteSpace(p.Owner) ? q.Where(_ => false) : q.Where(t => t.OwnerUsername == p.Owner);
                        break;
                }

                if (!string.IsNullOrWhiteSpace(p.Assignee))   q = q.Where(t => t.AssigneeUsername == p.Assignee);
                if (!string.IsNullOrWhiteSpace(p.Owner))   q = q.Where(t => t.OwnerUsername == p.Owner);
                if (!string.IsNullOrWhiteSpace(p.Status)) q = q.Where(t => t.Status == p.Status);
                if (!string.IsNullOrWhiteSpace(p.Priority)) q = q.Where(t => t.Priority == p.Priority);
                if (!string.IsNullOrWhiteSpace(p.Search))
                {
                    var s = p.Search.ToLower();
                    q = q.Where(t =>
                        t.Subject.ToLower().Contains(s) ||
                        t.Address.ToLower().Contains(s) ||
                        t.Description.ToLower().Contains(s));
                }

                var query = q
                    .OrderByDescending(t => t.CreatedAt)
                    .ProjectTo<TicketDto>(_mapper.ConfigurationProvider)
                    .AsNoTracking();

                var page = await PagedList<TicketDto>.CreateAsync(query, p.PageNumber, p.PageSize);
                return Result<PagedList<TicketDto>>.Success(page);
            }
        }
    }
}
