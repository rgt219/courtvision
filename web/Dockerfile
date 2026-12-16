FROM public.ecr.aws/docker/library/node:26-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production
FROM public.ecr.aws/docker/library/node:26-slim
WORKDIR /app
ENV NODE_ENV=production PORT=4000 API_URL=http://stats-api:8080
COPY --from=build /src/dist/courtvision-web ./dist/courtvision-web
USER node
EXPOSE 4000
CMD ["node", "dist/courtvision-web/server/server.mjs"]
