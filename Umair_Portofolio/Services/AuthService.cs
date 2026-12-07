
using Microsoft.AspNetCore.Identity;
using Umair_Portofolio.Dtos;
using System.Security.Claims;

namespace Umair_Portofolio.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly SignInManager<IdentityUser> _signInManager;

    public AuthService(
        UserManager<IdentityUser> userManager,
        SignInManager<IdentityUser> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }

    public async Task<IdentityResult> RegisterAsync(RegisterDto dto)
    {
        var user = new IdentityUser
        {
            UserName = dto.Email,
            Email = dto.Email
        };

        var result = await _userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
            return result;

        return await _userManager.AddToRoleAsync(user, "Gast");
    }

    public async Task<bool> LoginAsync(LoginDto dto)
    {
        var result = await _signInManager.PasswordSignInAsync(
            dto.Email,
            dto.Password,
            isPersistent: false,
            lockoutOnFailure: false);

        return result.Succeeded;
    }

    public async Task LogoutAsync()
    {
        await _signInManager.SignOutAsync();
    }

    public async Task<CurrentUserDto> GetCurrentUserAsync(
        ClaimsPrincipal principal)
    {
        var user = await _userManager.GetUserAsync(principal);

        if (user == null)
        {
            return new CurrentUserDto
            {
                IsAuthenticated = false,
                Email = null,
                Roles = new List<string>()
            };
        }

        var roles = await _userManager.GetRolesAsync(user);

        return new CurrentUserDto
        {
            IsAuthenticated = true,
            Email = user.Email,
            Roles = roles
        };
    }
}
