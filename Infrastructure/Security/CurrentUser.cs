using Application.Interfaces;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace API.Services
{
    public class CurrentUser : ICurrentUser
    {
        private readonly IHttpContextAccessor _accessor;
        public CurrentUser(IHttpContextAccessor accessor) => _accessor = accessor;

        public string GetUsername() => _accessor.HttpContext?.User?.FindFirstValue(ClaimTypes.Name) ?? "";
        public string GetEmail() => _accessor.HttpContext?.User?.FindFirstValue(ClaimTypes.Email) ?? "";
    }
}
