# Umair Portfolio – Frontend

## 1. Beschrijving

Dit project is een portfolio-website gebouwd met React en Vite. De frontend communiceert met een ASP.NET Core Web API. De API haalt gegevens op uit een SQL Server-database.

Gebruikers kunnen projecten en blogposts bekijken. Gebruikers met de rol Editor of Admin kunnen daarnaast projecten en blogposts aanmaken, aanpassen en verwijderen.

## 2. Gebruikte technologieën

- React
- Vite
- JavaScript
- React Router
- ASP.NET Core Web API
- Entity Framework Core
- SQL Server
- ASP.NET Core Identity

## 3. Projectstructuur

De belangrijkste frontendbestanden staan in `src`:

- `api`: functies voor communicatie met de backend.
- `components`: herbruikbare React-componenten.
- `context`: gedeelde gegevens over de ingelogde gebruiker.
- `pages`: de verschillende pagina's van de website.

## 4. Installatie

### Vereisten

Zorg ervoor dat de volgende software is geïnstalleerd:

- Node.js en npm
- .NET SDK
- SQL Server
- Een geschikte SQL Server-beheeromgeving, bijvoorbeeld SSMS.

### Frontend installeren

Open een terminal in de map `frontend` en voer uit:

```powershell
npm install
```

### Backend starten

Open een aparte terminal in de backendmap:

```powershell
cd Umair_Portofolio
dotnet run
```

De backend gebruikt de database-instellingen uit de configuratie van het backendproject. Zorg ervoor dat SQL Server bereikbaar is en dat de juiste database en connection string zijn ingesteld.

De API is bereikbaar via:

`http://localhost:5220`

### Frontend starten

Open een tweede terminal in de map `frontend`:

```powershell
npm run dev
```

De frontend is bereikbaar via:

`http://localhost:5173`

## 5. Communicatie tussen frontend en backend

De frontend gebruikt fetch-aanroepen om gegevens op te halen en wijzigingen naar de API te sturen.

In `vite.config.js` is een proxy ingesteld. Aanvragen die beginnen met `/api` worden doorgestuurd naar:

`http://localhost:5220`

Hierdoor hoeft de frontend niet rechtstreeks het volledige backendadres te gebruiken.

## 6. Inloggen en rollen

De applicatie gebruikt ASP.NET Core Identity voor gebruikersbeheer.

Er zijn drie rollen:

- Gast: kan projecten en blogposts bekijken.
- Editor: kan projecten en blogposts beheren.
- Admin: kan projecten en blogposts beheren.

Nieuwe accounts krijgen automatisch de rol Gast.

De huidige gebruiker en diens rollen worden opgehaald via de API. Na het vernieuwen van de pagina wordt deze informatie opnieuw geladen.

De backend controleert zelf of een gebruiker voldoende rechten heeft. Alleen knoppen verbergen in React is niet voldoende voor beveiliging.

## 7. Beveiliging

De applicatie gebruikt cookies voor authenticatie.

Bij het publiceren van de applicatie moet rekening worden gehouden met:

- Gebruik HTTPS voor beveiligde communicatie.
- Stel authenticatiecookies in met geschikte `Secure`, `HttpOnly` en `SameSite` instellingen.
- Beveilig schrijfverzoeken tegen Cross-Site Request Forgery (CSRF). Gebruik hiervoor passende antiforgery-maatregelen.
- Bewaar wachtwoorden en geheime configuratiegegevens niet in de frontend of in de Git-repository.
- Controleer autorisatie altijd in de backend.

## 8. Productiebuild en tests

### Frontend bouwen

Voer vanuit de map `frontend` uit:

```powershell
npm run build
``