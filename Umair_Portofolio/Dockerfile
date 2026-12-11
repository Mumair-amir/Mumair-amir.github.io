# Dockerfile voor de API (bouwcontext = map Umair_Portofolio)
# twee fasen: bouwen met de SDK, draaien met alleen de runtime

# fase 1: bouwen, de SDK bevat het gereedschap om C# te bouwen
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
# eerst alleen het csproj, zo hoeft restore niet opnieuw als alleen de code verandert
COPY Umair_Portofolio.csproj ./
RUN dotnet restore
COPY . .
# publish maakt de bestanden waarmee de API kan draaien
RUN dotnet publish -c Release -o /out /p:UseAppHost=false

# fase 2: draaien, alleen de ASP.NET Core runtime en onze gepubliceerde dll's
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
# de API luistert in de container op poort 8080 (standaard in .NET images)
EXPOSE 8080
# niet als root draaien, veiliger
USER $APP_UID
ENTRYPOINT ["dotnet", "Umair_Portofolio.dll"]
