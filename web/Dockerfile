FROM node:26-slim AS build
WORKDIR /src

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist/courtvision-web/browser/ /usr/share/nginx/html/
EXPOSE 8080
