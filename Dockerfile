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

RUN printf \
"server {\n\
    listen 3000;\n\
    server_name _;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    location / { try_files \$uri \$uri/ /index.html; }\n\
}\n" > /etc/nginx/conf.d/default.conf

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]