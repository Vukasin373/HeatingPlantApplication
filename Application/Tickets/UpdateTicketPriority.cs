// using Application.Core;
// using MediatR;
// using Microsoft.EntityFrameworkCore;
// using Persistence;

// namespace Application.Tickets
// {
//     public class UpdateTicketPriority
//     {
//         public class Command : IRequest<Result<Unit>>
//         {
//             public Guid TicketId { get; set; }
//             public string Priority { get; set; } // Low|Medium|High|Critical
//         }

//         public class Handler : IRequestHandler<Command, Result<Unit>>
//         {
//             private readonly DataContext _context;
//             public Handler(DataContext context) { _context = context; }

//             public async Task<Result<Unit>> Handle(Command r, CancellationToken ct)
//             {
//                 var t = await _context.Tickets.FirstOrDefaultAsync(x => x.Id == r.TicketId, ct);
//                 if (t == null) return Result<Unit>.Failure("Ticket not found");
//                 t.Priority = r.Priority;
//                 var ok = await _context.SaveChangesAsync(ct) > 0;
//                 return ok ? Result<Unit>.Success(Unit.Value) : Result<Unit>.Failure("Failed to update priority");
//             }
//         }
//     }
// }
