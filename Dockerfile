# Central de Leads: API Node + SQLite servindo o frontend já compilado.
# O frontend usa o kit compartilhado (github.com/HimiDesenlace/kit-ui-portfolio),
# que o package.json referencia como pasta vizinha (file:../kit-ui-portfolio).
FROM node:24-bookworm AS build
ARG KIT_REF=v1.0.0
RUN git clone --depth 1 --branch "$KIT_REF" https://github.com/HimiDesenlace/kit-ui-portfolio.git /kit-ui-portfolio \
 && cd /kit-ui-portfolio && npm ci --no-audit --no-fund && npm run build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3333 DATABASE_PATH=/data/central-de-leads.db
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/server ./server
COPY --from=build /app/shared ./shared
COPY --from=build /app/dist/web ./dist/web
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3333
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://localhost:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "start"]
