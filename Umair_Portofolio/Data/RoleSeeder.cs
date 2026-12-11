using Microsoft.AspNetCore.Identity;

namespace Umair_Portofolio.Data;
//maakt automatisch rollen met rolemanager
//in database AspNetRoles
public static class RoleSeeder
{private static readonly string[] Roles = { "Gast", "Editor", "Admin" };
     public static async Task SeedAsync(IServiceProvider services)
    { using var scope = services.CreateScope();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        foreach (var role in Roles)
        { if (!await roleManager.RoleExistsAsync(role))
            { await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        //testaccounts voor Admin en Editor, gegevens komen uit configuratie (.env of azure secrets)//
        //zo staat er geen wachtwoord in de code//
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        await MaakGebruikerAsync(userManager, config["SeedUsers:AdminEmail"], config["SeedUsers:AdminPassword"], "Admin");
        await MaakGebruikerAsync(userManager, config["SeedUsers:EditorEmail"], config["SeedUsers:EditorPassword"], "Editor");
    }

    private static async Task MaakGebruikerAsync(UserManager<IdentityUser> userManager, string? email, string? password, string role)
    {
        //niks ingevuld, dan slaan we deze gebruiker over//
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password)) return;

        //bestaat al, dan niet opnieuw aanmaken (seeder draait bij elke start)//
        if (await userManager.FindByEmailAsync(email) is not null) return;

        var user = new IdentityUser { UserName = email, Email = email };
        var result = await userManager.CreateAsync(user, password);
        if (result.Succeeded)
        { await userManager.AddToRoleAsync(user, role);
        }
    }
}
