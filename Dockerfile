# Build stage
FROM node:24.21-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy project files and build
COPY . .
# Release version for the signed-in footer (src/utilities/appVersion.js).
# CI passes it: --build-arg APP_VERSION="$(git describe --tags --match '<client>/v*')".
# Exported only when given, so an unset arg leaves the footer blank and never
# shadows a VITE_APP_VERSION from a copied-in .env.
ARG APP_VERSION=""
# Heap cap lives in package.json's "build" script; an inline NODE_OPTIONS
# there overrides any value set here, so keep it in one place.
RUN if [ -n "$APP_VERSION" ]; then export VITE_APP_VERSION="$APP_VERSION"; fi \
  && yarn build

# Run stage
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]