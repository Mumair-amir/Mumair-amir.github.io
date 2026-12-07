
namespace Umair_Portofolio.Dtos;

public class CurrentUserDto
{
    public bool IsAuthenticated { get; set; }
    public string? Email { get; set; }
    public IList<string> Roles { get; set; } = new List<string>();
}
