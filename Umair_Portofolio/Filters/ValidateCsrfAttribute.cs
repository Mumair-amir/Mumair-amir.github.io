using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Umair_Portofolio.Filters;
//controllerfilter voor CSRF bescherming//
//zet [ValidateCsrf] boven een schrijvende actie (POST, PUT, DELETE)//
//de api controleert dan het token in de header X-CSRF-TOKEN samen met de antiforgery cookie//
public class ValidateCsrfAttribute : Attribute, IAsyncAuthorizationFilter, IOrderedFilter
{
    //Order 1 = draait NA [Authorize], zodat je zonder login nog steeds 401/403 krijgt//
    public int Order => 1;

    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var antiforgery = context.HttpContext.RequestServices.GetRequiredService<IAntiforgery>();
        try
        {
            await antiforgery.ValidateRequestAsync(context.HttpContext); //controleert token + cookie//
        }
        catch (AntiforgeryValidationException)
        {
            //geen of verkeerd token, de actie wordt niet uitgevoerd//
            context.Result = new BadRequestObjectResult(new { message = "Ongeldig of ontbrekend CSRF-token." });
        }
    }
}
