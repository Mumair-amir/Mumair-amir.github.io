using System.Net.Http.Json;

namespace Umair_Portofolio.Tests;
//doet in de tests hetzelfde als de frontend//
//bij elke schrijfactie eerst een CSRF token ophalen en meesturen in de header//
public class CsrfHandler : DelegatingHandler
{
    private record CsrfAntwoord(string Token);

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        if (request.Method != HttpMethod.Get) //alleen POST, PUT en DELETE hebben een token nodig//
        {
            var csrfRequest = new HttpRequestMessage(HttpMethod.Get, new Uri(request.RequestUri!, "/api/security/csrf"));
            var csrfResponse = await base.SendAsync(csrfRequest, cancellationToken);
            var antwoord = await csrfResponse.Content.ReadFromJsonAsync<CsrfAntwoord>(cancellationToken);
            request.Headers.Add("X-CSRF-TOKEN", antwoord!.Token);
        }
        return await base.SendAsync(request, cancellationToken);
    }
}
