# Azure inrichten (eenmalig)

Deze stappen doe je één keer in de [Azure Portal](https://portal.azure.com). Daarna publiceert de GitHub Actions-workflow (`.github/workflows/ci-cd.yml`) elke nieuwe versie.

Azure for Students staat niet elke regio toe. Welke regio's mogen, zie je bij **Policy → Assignments → Allowed resource deployment regions → Parameters**. Voor SQL-servers geldt daarbovenop nog een eigen beperking per regio.

Gebruikte regio's in dit project:

| Onderdeel | Regio | Waarom |
|---|---|---|
| Container Registry | Germany West Central | dichtbij, wordt alleen gebruikt bij publiceren |
| SQL-server en database | France Central | Germany West Central was voor SQL niet toegestaan |
| Container Apps en managed identity | France Central | dezelfde regio als de database, zodat API en database dicht bij elkaar staan |

Live: frontend `https://portfolio-web.wonderfulfield-3a747372.francecentral.azurecontainerapps.io`

## Namen die we gebruiken

| Onderdeel | Naam | Opmerking |
|---|---|---|
| Resource group | `rg-portfolio` | |
| Container Registry | `portfolioumair` | moet wereldwijd uniek zijn, alleen kleine letters en cijfers, pas zo nodig aan |
| SQL-server | `sql-portfolio-umair` | moet wereldwijd uniek zijn |
| SQL-database | `PortfolioDb` | |
| Managed identity (voor GitHub) | `id-github-portfolio` | |
| Container Apps-omgeving | `cae-portfolio` | |
| Container App API | `portfolio-api` | deze naam staat ook in de workflow |
| Container App frontend | `portfolio-web` | deze naam staat ook in de workflow |

Wijkt een naam af, pas die dan ook aan in de stappen hieronder (en voor de twee apps in `ci-cd.yml`).

---

## Stap 1 – Resource group
1. Zoek **Resource groups** → **Create**.
2. Naam `rg-portfolio`, kies je regio → **Review + create** → **Create**.

## Stap 2 – Container Registry (ACR)
1. Zoek **Container registries** → **Create**.
2. Resource group `rg-portfolio`, naam `portfolioumair`, pricing plan **Basic** (goedkoopste).
3. **Review + create** → **Create**.
4. Open de registry → **Settings → Access keys** → zet **Admin user** aan. Container Apps gebruikt dit straks om de images op te halen.

## Stap 3 – Azure SQL Database
1. Zoek **SQL databases** → **Create**.
2. Bovenaan staat vaak de banner **Free offer** → klik **Apply offer** (gratis tot een maandelijkse limiet).
3. Resource group `rg-portfolio`, databasenaam `PortfolioDb`.
4. Server → **Create new**:
   - naam `sql-portfolio-umair`, dezelfde regio
   - Authentication method: **Use SQL authentication**
   - kies een admin login (bijv. `portfolioadmin`) en een sterk wachtwoord → **bewaar dit veilig, niet in git**
5. Bij de free offer: kies **Auto-pause the database until next month** als de limiet bereikt is (dan kost het niets extra).
6. Tabblad **Networking**:
   - Connectivity method: **Public endpoint**
   - **Allow Azure services and resources to access this server**: **Yes** (zo bereikt de API-container de database)
   - **Add current client IP address**: **Yes** (zo kun je vanaf je laptop de migraties uitvoeren)
7. **Review + create** → **Create**.
8. Open de database → **Settings → Connection strings** → kopieer de **ADO.NET (SQL authentication)** string en vul je wachtwoord in op de plek van `{your_password}`. Dit is je **Azure-connectionstring**.

## Stap 4 – Schema aanmaken met EF Core-migraties (vanaf je laptop)
In de projectmap, in PowerShell:
```powershell
dotnet tool restore
dotnet ef database update --project Umair_Portofolio --connection "<jouw Azure-connectionstring>"
```
Eindigt dit met `Done.`, dan staan alle tabellen in Azure SQL. Krijg je een firewallfout, voeg dan bij de SQL-server onder **Security → Networking** je huidige IP-adres toe.

## Stap 5 – Inloggen vanuit GitHub zonder wachtwoord (managed identity + OIDC)
1. Zoek **Managed Identities** → **Create** → resource group `rg-portfolio`, naam `id-github-portfolio` → **Create**.
2. Open de identity → **Settings → Federated credentials** → **Add credential**:
   - Scenario: **GitHub Actions deploying Azure resources**
   - Organization: `Mumair-amir`
   - Repository: `Mumair-amir.github.io`
   - Entity: **Branch**, branch `main`
   - Name: `github-main` → **Add**
3. Ga naar resource group `rg-portfolio` → **Access control (IAM)** → **Add → Add role assignment**:
   - Role: **Contributor** (tabblad *Privileged administrator roles*)
   - Assign access to: **Managed identity** → kies `id-github-portfolio`
   - **Review + assign**
4. Noteer van de identity (pagina **Overview**): **Client ID**. Noteer ook je **Tenant ID** (zoek *Microsoft Entra ID*) en **Subscription ID** (zoek *Subscriptions*). Dit zijn geen geheimen, maar ID's.

## Stap 6 – GitHub-variabelen instellen
In je repository op GitHub: **Settings → Secrets and variables → Actions → tabblad Variables → New repository variable**:

| Naam | Waarde |
|---|---|
| `AZURE_CLIENT_ID` | Client ID van `id-github-portfolio` |
| `AZURE_TENANT_ID` | je Tenant ID |
| `AZURE_SUBSCRIPTION_ID` | je Subscription ID |
| `ACR_NAME` | `portfolioumair` |
| `RESOURCE_GROUP` | `rg-portfolio` |

Zet `DEPLOY_ENABLED` **nog niet**. De Container Apps bestaan nog niet.

## Stap 7 – Eerste images in de registry zetten
Push je code naar `main` (of start de workflow handmatig via **Actions → Portfolio CI en CD → Run workflow**).
Nu draaien **verify** en **publish**. **deploy** wordt overgeslagen.
Controleer in de registry onder **Services → Repositories** dat `portfolio-api` en `portfolio-web` er staan.

## Stap 8 – Container App voor de API
1. Zoek **Container Apps** → **Create**.
2. Basics: resource group `rg-portfolio`, naam `portfolio-api`, regio, Container Apps environment → **Create new** → naam `cae-portfolio`, zone redundancy **Disabled**, tabblad **Monitoring** → Logs destination **Don't save logs**. (Azure for Students krijgt een *express*-omgeving; die ondersteunt Azure Monitor-logs niet. Live logs zie je nog steeds via **Monitoring → Log stream** bij de app.)
3. Tabblad **Container**:
   - zet *Use quickstart image* **uit**
   - Image source: **Azure Container Registry**, registry `portfolioumair`, image `portfolio-api`, tag: de enige tag (de commit)
   - Authentication: **Admin credentials**
   - CPU/memory: de kleinste optie (0.25 CPU / 0.5 Gi)
   - **Environment variables** (*Source* = *Manual entry*):
     - `SeedUsers__AdminEmail` = jouw admin-e-mail
     - `SeedUsers__EditorEmail` = jouw editor-e-mail
4. Tabblad **Ingress**:
   - Ingress: **Enabled**
   - Ingress traffic: **Accepting traffic from anywhere**. In een *express*-omgeving (Azure for Students) routeert Azure geen verkeer tussen apps via interne ingress; met *Limited to Container Apps Environment* krijgt nginx alleen `404 Not found`. De API blijft beveiligd: schrijven vereist login, de rol Editor/Admin en een geldig CSRF-token.
     Achteraf aanpassen kan in Cloud Shell: `az containerapp ingress update -g rg-portfolio -n portfolio-api --type external`
   - Insecure connections: **uit** (een express-omgeving staat alleen HTTPS toe)
   - Target port: **8080**
5. **Review + create** → **Create**. (De eerste start mag mislukken: de connectionstring ontbreekt nog.)
6. Open `portfolio-api` → **Settings → Secrets** → **Add**:
   - `db-connection` = je Azure-connectionstring
   - `admin-password` = wachtwoord voor het Admin-account
   - `editor-password` = wachtwoord voor het Editor-account
7. **Application → Containers** → **Edit and deploy** → klik de container → **Environment variables** → voeg toe met *Source* = **Reference a secret**:
   - `ConnectionStrings__DefaultConnection` → `db-connection`
   - `SeedUsers__AdminPassword` → `admin-password`
   - `SeedUsers__EditorPassword` → `editor-password`
   - **Save** → **Create**. Er start een nieuwe revision.
8. **Application → Scale**: min replicas `0`, max replicas `1` (goedkoop; de eerste aanvraag na een tijdje stilte duurt even).

## Stap 9 – Container App voor de frontend
1. **Container Apps** → **Create** → naam `portfolio-web`, **dezelfde** environment `cae-portfolio`.
2. Tabblad **Container**: registry `portfolioumair`, image `portfolio-web`, de commit-tag, Admin credentials, kleinste CPU/memory.
   - Environment variable: `API_URL` = het **HTTPS-adres** van de API: open `portfolio-api` → **Overview** → *Application Url* (`https://portfolio-api.<...>.francecentral.azurecontainerapps.io`, zonder `/` aan het eind). nginx stuurt `/api` via HTTPS door naar dit adres. Gebruik niet de korte naam `http://portfolio-api`: die bestaat niet in een express-omgeving en nginx start dan niet (`host not found in upstream`).
3. Tabblad **Ingress**: Enabled, **Accepting traffic from anywhere**, Insecure connections **niet** toestaan, target port **8080**.
4. **Review + create** → **Create**.
5. **Scale**: min `0`, max `1`.
6. Open `portfolio-web` → **Overview** → **Application Url** (`https://portfolio-web.<...>.azurecontainerapps.io`). Dit is je **publieke URL**, met HTTPS en certificaat van Azure.

## Stap 10 – Deploy aanzetten
Voeg in GitHub de variabele toe: `DEPLOY_ENABLED` = `true`.
Vanaf nu voert elke push naar `main` alle drie de jobs uit: **verify → publish → deploy**.

---

## Opnieuw publiceren
1. Wijzig code, commit en push naar `main`.
2. Kijk in **Actions** of de run groen is en bij jouw commit hoort.
3. De nieuwe images hebben de commit als tag; in de Container App zie je onder **Revisions** de nieuwe versie.

## Kosten in de gaten houden
- Container Apps (Consumption) en de free offer van Azure SQL hebben een gratis maandelijkse hoeveelheid.
- Container Registry Basic kost een paar euro per maand van je studententegoed.
- Kijk regelmatig bij **Cost Management**. Na de beoordeling kun je de resource group `rg-portfolio` verwijderen; dan is alles weg.
