# Build the site
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
# Skips native builds for server-only packages (bcrypt) that the site doesn't use
RUN npm ci --ignore-scripts

COPY . .

# The API address is baked in at build time:
# docker build --build-arg VITE_API_BASE_URL=https://your-api .
ARG VITE_API_BASE_URL
RUN test -n "$VITE_API_BASE_URL" || (echo "Missing --build-arg VITE_API_BASE_URL" && exit 1)
RUN VITE_API_BASE_URL="$VITE_API_BASE_URL" npm run build

# Serve the built files
FROM node:22-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist

USER node
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
