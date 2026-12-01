# Official image: browsers and system dependencies already installed.
# Keep the tag in sync with the @playwright/test version in package.json.
FROM mcr.microsoft.com/playwright:v1.65.1-noble

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json playwright.config.ts ./
COPY pages ./pages
COPY tests ./tests

ENV CI=true

CMD ["npx", "playwright", "test"]
