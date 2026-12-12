# Architectuur

Bijgewerkt voor opdracht 6: de app draait nu in containers, lokaal met Docker Compose en online op Azure.

## Online (Azure)

```mermaid
flowchart LR
    gebruiker["Browser"]

    subgraph azure["Azure (resource group rg-portfolio)"]
        subgraph cae["Container Apps-omgeving cae-portfolio (France Central)"]
            web["portfolio-web<br/>nginx + React build<br/>poort 8080"]
            api["portfolio-api<br/>ASP.NET Core API<br/>poort 8080"]
        end
        sql[("Azure SQL<br/>PortfolioDb")]
        acr["Container Registry<br/>portfolioumair"]
        id["Managed identity<br/>id-github-portfolio"]
    end

    subgraph github["GitHub"]
        repo["repo main"]
        actions["GitHub Actions<br/>verify → publish → deploy"]
    end

    gebruiker -- "HTTPS" --> web
    web -- "/api via HTTPS" --> api
    api -- "EF Core<br/>secret db-connection" --> sql
    repo -- "push" --> actions
    actions -- "OIDC login" --> id
    actions -- "docker push<br/>tag = commit-hash" --> acr
    actions -- "az containerapp update" --> cae
    acr -. "image ophalen" .-> web
    acr -. "image ophalen" .-> api
```

## Lokaal (Docker Compose)

```mermaid
flowchart LR
    browser["Browser<br/>localhost:8080"]
    laptop["dotnet ef<br/>(migraties)"]

    subgraph compose["Docker Compose netwerk"]
        web["web<br/>nginx + React build"]
        api["api<br/>ASP.NET Core API"]
        db[("db<br/>SQL Server 2022")]
    end

    vol[["benoemd volume<br/>portfolio-data"]]

    browser -- "HTTP 8080" --> web
    web -- "/api → http://api:8080" --> api
    api -- "Server=db,1433" --> db
    db --- vol
    laptop -- "127.0.0.1:14330" --> db
```

## Wat doet elk onderdeel
| Onderdeel | Taak |
|---|---|
| **web** (nginx) | levert de React-bestanden en stuurt alles onder `/api/` door naar de API. Onbekende routes zoals `/projects/1` krijgen `index.html`, zodat React Router de pagina laat zien, ook na verversen. |
| **api** | controllers → services → EF Core. Regelt login (Identity-cookie), rollen en CSRF-controle. Maakt bij het opstarten de rollen en de Admin- en Editor-accounts aan. |
| **db / Azure SQL** | bewaart projecten, blogposts en gebruikers. Het schema komt uit de EF Core-migraties. |
| **Container Registry** | bewaart de images die GitHub Actions bouwt. |
| **GitHub Actions** | test eerst (verify). Alleen als dat lukt worden de images gepubliceerd en wordt Azure bijgewerkt. |
| **Managed identity** | laat GitHub inloggen bij Azure zonder wachtwoord (OIDC, alleen voor branch `main`). |

## Keuzes en onderbouwing

### Keuze 1: nginx stuurt `/api` door naar de API (één adres)
De browser praat alleen met **web**. nginx stuurt elk verzoek naar `/api/...` door naar de API.

Waarom:
- Voor de browser komen frontend en API van **hetzelfde adres**. Daardoor is er geen CORS nodig en werkt de login-cookie met `SameSite=Strict` gewoon.
- De frontend hoeft het adres van de API niet te kennen. Dat adres staat in één omgevingsvariabele `API_URL`: lokaal `http://api:8080`, online het HTTPS-adres van `portfolio-api`. Hetzelfde image werkt dus lokaal en online.
- nginx geeft de header `X-Forwarded-Proto` door. Zo weet de API dat de bezoeker HTTPS gebruikt en zet die de cookies op `Secure`.

### Keuze 2: data staat buiten de container
Containers worden bij elke publicatie vervangen. Daarom staat de data er nooit ín:
- **Lokaal** staat de SQL Server-data in het **benoemde volume `portfolio-data`**. `docker compose down` en `up` maken nieuwe containers, maar het volume blijft en de items bestaan nog.
- **Online** gebruiken we **Azure SQL**, een beheerde database. Een nieuwe versie van `portfolio-api` maakt alleen een nieuwe container; de database wordt niet aangeraakt. Daarom bleef bij de tweede publicatie (footer versie 2) alle data bewaard.

## Bijzonderheden van deze opzet
- **Express-omgeving (Azure for Students):** hierin werkt interne verbinding tussen twee apps niet. Daarom heeft `portfolio-api` ook een **externe** ingress (alleen HTTPS). De beveiliging zit in de API zelf: login, rol en CSRF-token.
- **Regio's:** Azure for Students staat maar een paar regio's toe. De registry staat in Germany West Central. SQL mocht daar niet, dus SQL en de Container Apps staan in France Central.
- **Geheimen:** lokaal in `.env` (niet in git), online als Container App-secrets (`db-connection`, `admin-password`, `editor-password`).
