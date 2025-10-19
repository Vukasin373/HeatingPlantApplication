using Application.Tickets;
using Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [AllowAnonymous]
    public class TicketController : BaseController
    {
        [HttpGet]
        public async Task<IActionResult> GetTickets([FromQuery] TicketParams param)
            => GetPagedResult(await Mediator.Send(new ListTickets.Query { Params = param }));

        [HttpPost("createTicket")]
        [RequestSizeLimit(25_000_000)] 
        public async Task<IActionResult> CreateTicket([FromForm] CreateTicket.Command cmd)
            => GetResult(await Mediator.Send(cmd));

        [HttpPost("assign")]
        public async Task<IActionResult> Assign([FromBody] AssignTicket.Command cmd)
            => GetResult(await Mediator.Send(cmd));

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateTicketStatus.Command body)
        {
            body.TicketId = id;
            return GetResult(await Mediator.Send(body));
        }

        // [HttpPut("{id}/priority")]
        // public async Task<IActionResult> UpdatePriority(Guid id, [FromBody] UpdateTicketPriority.Command body)
        // {
        //     body.TicketId = id;
        //     return GetResult(await Mediator.Send(body));
        // }
    }
}
