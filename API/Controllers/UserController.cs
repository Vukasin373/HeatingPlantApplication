using Microsoft.AspNetCore.Mvc;
using Persistence;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly DataContext _context;
        public UsersController(DataContext context) => _context = context;

        [HttpGet("technicians")]
        public IActionResult GetTechnicians()
        {
            var list = _context.Users
                .Where(u => u.Role == "Technician")
                .Select(u => new
                {
                    u.UserName,
                    u.Email,
                    u.Image
                }).ToList();
            return Ok(list);
        }
        
        [HttpGet("ticketOwnerUsers")]
        public IActionResult GetTicketOwnerUsers()
        {
            var list = _context.Users
                .Where(u => u.Role == "User")
                .Select(u => new {
                    u.UserName, u.Email, u.Image
                }).ToList();
            return Ok(list);
        }
    }
}
