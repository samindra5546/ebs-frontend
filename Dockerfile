# Build stage
FROM node:24.21-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy project files and build
COPY . .
# Heap cap lives in package.json's "build" script; an inline NODE_OPTIONS
# there overrides any value set here, so keep it in one place.
RUN yarn build

# Run stage
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

# Templated, not copied straight to conf.d: the stock nginx entrypoint runs
# envsubst over /etc/nginx/templates/*.template at container start.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Restrict envsubst to our own placeholders so nginx's $csp / $uri / $host
# are left alone.
ENV NGINX_ENVSUBST_FILTER=^CSP_

# FAIL-SAFE DEFAULTS: the full list, so a deployment that sets nothing never
# loses an API host it was previously allowed to reach. (The img-src and FCM
# narrowing in the template DOES apply everywhere regardless - that is the
# point of it.) Each environment SHOULD override CSP_TENANT_ORIGINS with only
# its own parent domain, and set CSP_INTERNAL_ORIGINS="" anywhere
# internet-facing. See nginx.conf.template.
ENV CSP_TENANT_ORIGINS="https://*.us-bangla.com wss://*.us-bangla.com https://*.us-banglaleather.com wss://*.us-banglaleather.com https://*.usbair.com wss://*.usbair.com https://*.airastra.com wss://*.airastra.com https://*.foodibd.com wss://*.foodibd.com https://*.cartup.com wss://*.cartup.com https://*.carrybee.com wss://*.carrybee.com https://*.triplover.com wss://*.triplover.com https://*.firsttrip.com wss://*.firsttrip.com https://*.technonext.net wss://*.technonext.net"
ENV CSP_INTERNAL_ORIGINS="http://10.70.57.91:* http://192.168.169.98:* http://10.70.62.2:* ws://10.70.57.91:* ws://192.168.169.98:*"

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]