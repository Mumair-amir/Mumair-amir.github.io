using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace Umair_Portofolio.Controllers;
//geeft de frontend een CSRF token//
//de frontend haalt dit op vlak voor elke schrijfactie en stuurt het mee in de header//
[ApiController]
[Route("api/security")]
public class SecurityController : ControllerBase
{
    private readonly IAntiforgery _antiforgery;

    public SecurityController(IAntiforgery antiforgery) //DI .net levert antiforgery//
    {
        _antiforgery = antiforgery;
    }

    [HttpGet("csrf")]
    public IActionResult GetCsrfToken()
    {
        //maakt een token en zet de bijbehorende antiforgery cookie in de response//
        var tokens = _antiforgery.GetAndStoreTokens(HttpContext);
        return Ok(new { token = tokens.RequestToken });
    }
}
