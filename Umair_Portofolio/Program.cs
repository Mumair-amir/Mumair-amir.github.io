using Microsoft.EntityFrameworkCore;
using Umair_Portofolio.Data;
using Umair_Portofolio.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
// dependancy injection registreren //
//ID services registreren
builder.Services.AddDbContext<AppDbContext>(options =>  
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))); //(config ef core om sql te gebruiken)
    builder.Services.AddIdentity<IdentityUser, IdentityRole>().AddEntityFrameworkStores<AppDbContext>();//wachtwoord restricties zijn hier handig
    //regis Identity en opslaan via efcore//
builder.Services.ConfigureApplicationCookie(options =>  //past de instellingen aan van de cookie die AddIdentity heeft aangemaakt.
{options.Cookie.HttpOnly = true; //javascript kan de inlogcookie niet uitlezen//
options.Cookie.SecurePolicy = CookieSecurePolicy.Always; //cookie alleen via HTTPS meesturen//
options.Cookie.SameSite = SameSiteMode.Strict; //cookie niet meesturen vanaf andere websites//
options.Events.OnRedirectToLogin = context =>
{ context.Response.StatusCode = StatusCodes.Status401Unauthorized;
return Task.CompletedTask; };
options.Events.OnRedirectToAccessDenied=context=>
{context.Response.StatusCode=StatusCodes.Status403Forbidden; // stuur onauto gebruikers door naar een login page
return Task.CompletedTask;};
});
builder.Services.AddAntiforgery(options => //CSRF bescherming, frontend stuurt token mee in deze header//
{options.HeaderName = "X-CSRF-TOKEN";
options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest; //Secure bij https (online), lokaal via http werkt het ook//
options.Cookie.SameSite = SameSiteMode.Strict;
});
builder.Services.Configure<ForwardedHeadersOptions>(options => //achter nginx en azure komt het verzoek binnen als http//
{options.ForwardedHeaders = ForwardedHeaders.XForwardedProto; //lees uit de header of het oorspronkelijke verzoek https was//
options.KnownIPNetworks.Clear(); //de proxy (nginx) staat in het docker/azure netwerk, niet op localhost//
options.KnownProxies.Clear();
});
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogpostService, BlogpostService>(); // DI instellen//
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IAuthService, AuthService>();
//dep incj voor auth service

var app = builder.Build(); //bouwt de app op basis van de configuratie in builder  // rollseeder aanroepen
app.UseForwardedHeaders(); //als eerste, zodat de rest weet dat het verzoek https was//

await RoleSeeder.SeedAsync(app.Services);
//maakt de rollen bij het opstraten 
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();   //leest de cookie
app.UseAuthorization();    //controleert de rol
app.MapControllers();

app.Run();
public partial class Program { } //patial voegt lege uitbreiding toe aan klasse//
//zichtbaar maken voor testproject