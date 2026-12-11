
// Haalt een CSRF token op bij de api
//dit token sturen we mee bij elke schrijfactie (POST, PUT, DELETE)//
//zo weet de api dat het verzoek echt van onze eigen website komt//
export async function getCsrfToken() {
    const response = await fetch("/api/security/csrf", {
        credentials: "include", //de api zet ook een antiforgery cookie, die moet meekomen//
        cache: "no-store" //altijd een nieuw token, niet uit de cache//
    });

    if (!response.ok) {
        throw new Error("CSRF-token ophalen is mislukt.");
    }

    const data = await response.json();
    return data.token;
}
