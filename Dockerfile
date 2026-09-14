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

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]