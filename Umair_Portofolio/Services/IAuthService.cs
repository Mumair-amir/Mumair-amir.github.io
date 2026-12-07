
using Microsoft.AspNetCore.Identity;
using Umair_Portofolio.Dtos;
using System.Security.Claims;

namespace Umair_Portofolio.Services;

public interface IAuthService
{
    Task<IdentityResult> RegisterAsync(RegisterDto dto);
    Task<bool> LoginAsync(LoginDto dto);
    Task LogoutAsync();

    Task<CurrentUserDto> GetCurrentUserAsync(ClaimsPrincipal principal);
}
