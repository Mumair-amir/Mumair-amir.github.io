# Dockerfile voor de React frontend (bouwcontext = map frontend)

# fase 1: bouwen met Node, vite maakt de map dist
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
# npm ci installeert precies de versies uit package-lock.json
RUN npm ci
COPY . .
RUN npm run build

# fase 2: nginx levert de gebouwde bestanden aan de browser
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# nginx vult bij het starten ${API_URL} in en zet het resultaat in /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/templates/default.conf.template
# standaard adres van de api binnen docker compose, in azure overschrijven we dit
ENV API_URL=http://api:8080
EXPOSE 8080
