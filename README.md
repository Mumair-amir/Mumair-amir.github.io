# Portfolio van Umair Amir

Portfoliosite met projecten en blogposts (WPFW). Bezoekers kunnen alles lezen; alleen een **Editor** of **Admin** kan iets toevoegen, wijzigen of verwijderen.

- Live: https://portfolio-web.wonderfulfield-3a747372.francecentral.azurecontainerapps.io
- Repo: https://github.com/Mumair-amir/Mumair-amir.github.io
- Architectuur: [docs/ARCHITECTUUR.md](docs/ARCHITECTUUR.md)
- Azure eenmalig inrichten: [docs/AZURE_STAPPEN.md](docs/AZURE_STAPPEN.md)

## Technische gegevens
| Onderdeel | Keuze |
|---|---|
| Backend | ASP.NET Core Web API, .NET 10, controllers → services → EF Core |
| Database | SQL Server (lokaal in een container, online Azure SQL) |
| Inloggen | ASP.NET Identity met een cookie, rollen `Gast`, `Editor`, `Admin` |
| Frontend | React 19 + Vite + React Router |
| Tests | xUnit met WebApplicationFactory (`Umair_Portofolio.Tests/`) |
| Containers | Docker en Docker Compose |
| CI/CD | GitHub Actions (`.github/workflows/ci-cd.yml`) |
| Hosting | Azure Container Apps + Azure SQL Database |

## Mappen
| Map / bestand | Inhoud |
|---|---|
| `Umair_Portofolio/` | de API (Controllers, Services, Data, Models, Dtos, Filters, Migrations) + `Dockerfile` |
| `Umair_Portofolio.Tests/` | API-tests |
| `frontend/` | React-app + `Dockerfile` + `nginx.conf` |
| `compose.yaml` | start web, api en db samen |
| `.env.example` | voorbeeld van de lokale geheimen (placeholders) |
| `dotnet-tools.json` | vaste versie van `dotnet-ef` voor migraties |
| `.github/workflows/ci-cd.yml` | testen, images publiceren, Azure bijwerken |
| `docs/` | architectuur en Azure-stappen |

## Endpoints
| Methode en route | Wie |
|---|---|
| `GET /api/projects`, `GET /api/projects/{id}` | iedereen |
| `POST`, `PUT /{id}`, `DELETE /{id}` op `/api/projects` | Editor of Admin + CSRF-token |
| hetzelfde voor `/api/blogposts` | |
| `GET /api/security/csrf` | iedereen, geeft een CSRF-token |
| `POST /api/auth/register`, `/login`, `/logout` | iedereen + CSRF-token |
| `GET /api/auth/me` | iedereen, laat zien wie er ingelogd is |

Zonder login geeft een schrijfactie **401**, als Gast **403**, zonder CSRF-token **400**.

---

## Lokaal starten met Docker
Nodig: Docker Desktop en de .NET 10 SDK (alleen voor de migraties).

**1. Geheimen klaarzetten**
```powershell
copy .env.example .env
```
Vul in `.env` je eigen wachtwoorden in. `.env` staat in `.gitignore` en komt nooit in git.

**2. Database starten**
```powershell
docker compose up -d --wait db
```

**3. Schema aanmaken met EF Core-migraties**
```powershell
dotnet tool restore
dotnet ef database update --project Umair_Portofolio --connection "Server=127.0.0.1,14330;Database=PortfolioDb;User Id=sa;Password=<DB_PASSWORD uit .env>;TrustServerCertificate=True"
```
Gebruik `127.0.0.1` en niet `localhost`, anders kan de verbinding blijven hangen.

**4. Alles starten**
```powershell
docker compose up -d --build
```
Open http://localhost:8080. Met `docker compose ps` zie je de drie services.

**Testaccounts:** bij het opstarten maakt de `RoleSeeder` een Admin en een Editor aan met de e-mails en wachtwoorden uit `.env` (`ADMIN_...` en `EDITOR_...`). Een account dat je zelf registreert krijgt altijd de rol **Gast**.

**Data blijft bewaard:** de database staat in het benoemde volume `portfolio-data`.
```powershell
docker compose down       # containers weg, volume blijft
docker compose up -d      # nieuwe containers, je data is er nog
```
Alleen `docker compose down -v` verwijdert ook het volume.

## Lokaal starten zonder Docker (ontwikkelen)
Met SQL Server Express (`localhost\SQLEXPRESS`, staat in `appsettings.json`):
```powershell
dotnet tool restore
dotnet ef database update --project Umair_Portofolio
dotnet run --project Umair_Portofolio --launch-profile http
```
En in een tweede terminal:
```powershell
cd frontend
npm install
npm run dev
```
Vite stuurt `/api` door naar `http://localhost:5220`. Swagger: http://localhost:5220/swagger.

## Tests
```powershell
dotnet test Umair_Portofolio.slnx
```
De tests gebruiken standaard `PortfolioDb_Test` op SQLEXPRESS. Een andere database kan via de omgevingsvariabele `TEST_CONNECTION_STRING` (zo doet GitHub Actions dat).

---

## Configuratie en geheimen
Er staan geen echte wachtwoorden in de repo. .NET leest instellingen ook uit omgevingsvariabelen; een dubbele underscore `__` staat voor `:`.

| Instelling | Lokaal (Compose) | Azure (`portfolio-api`) |
|---|---|---|
| `ConnectionStrings__DefaultConnection` | in `compose.yaml`, wachtwoord uit `.env` | secret `db-connection` |
| `SeedUsers__AdminEmail` / `SeedUsers__EditorEmail` | uit `.env` | gewone omgevingsvariabele |
| `SeedUsers__AdminPassword` / `SeedUsers__EditorPassword` | uit `.env` | secrets `admin-password` / `editor-password` |
| `API_URL` (frontend, nginx) | `http://api:8080` | HTTPS-adres van `portfolio-api` |

GitHub Actions logt in bij Azure met een managed identity (OIDC). Daarvoor staan alleen ID's bij **Settings → Secrets and variables → Actions → Variables**: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `ACR_NAME`, `RESOURCE_GROUP`, `DEPLOY_ENABLED`. Er is geen wachtwoord nodig.

## Beveiliging
- Login-cookie: `HttpOnly`, `Secure`, `SameSite=Strict`.
- CSRF: de frontend haalt een token op via `/api/security/csrf` en stuurt het mee in de header `X-CSRF-TOKEN` bij elke POST, PUT en DELETE (filter `ValidateCsrf`).
- Online alleen HTTPS (Azure ingress, insecure staat uit).
- Een nieuw account is altijd `Gast`; schrijven mag alleen met `Editor` of `Admin`.

---

## Publiceren (GitHub Actions)
Elke push naar `main` start de workflow **Portfolio CI en CD**:

1. **verify**: start een SQL Server-container, draait `dotnet test` en `npm run build`. Faalt er iets, dan stopt de workflow en wordt er niets gepubliceerd.
2. **publish**: bouwt de images `portfolio-api` en `portfolio-web` en zet ze in Azure Container Registry (`portfolioumair`) met de commit-hash als tag.
3. **deploy**: zet beide Container Apps op de nieuwe images.

**Opnieuw publiceren** = een wijziging committen en pushen naar `main`. Handmatig starten kan via **Actions → Portfolio CI en CD → Run workflow**.

Controleren welke versie online draait (Azure Cloud Shell):
```bash
az containerapp show -g rg-portfolio -n portfolio-web --query "properties.template.containers[0].image" -o tsv
```

## Migraties op Azure
Het schema is één keer handmatig vanaf de laptop aangemaakt (zie stap 4 in [docs/AZURE_STAPPEN.md](docs/AZURE_STAPPEN.md)):
```powershell
dotnet ef database update --project Umair_Portofolio --connection "<Azure-connectionstring>"
```
Komt er later een nieuwe migratie bij, dan voer je dit commando opnieuw uit vóór je pusht. Typ de connectionstring niet in een bestand dat in git komt.
