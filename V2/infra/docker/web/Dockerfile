# Multi-stage build: membangun Web PWA S1 (/) dan S2 (/pendamping/) lalu menyajikannya lewat Nginx.
FROM node:22-alpine AS frontend
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY packages ./packages
COPY apps ./apps
COPY tools ./tools
RUN pnpm install --frozen-lockfile
RUN VITE_BASE_PATH=/siswa/ pnpm --filter siswa build
RUN VITE_BASE_PATH=/pendamping/ pnpm --filter pendamping build

FROM nginx:1.29-alpine
COPY infra/docker/web/default.conf /etc/nginx/conf.d/default.conf
COPY backend/public /var/www/backend/public
COPY --from=frontend /app/apps/siswa/dist /var/www/siswa
COPY --from=frontend /app/apps/pendamping/dist /var/www/pendamping
