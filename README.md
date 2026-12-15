# Bitcoin Miner and Android Wallet web app

This repository includes a small Node.js web app based on the project's GitHub
Pages landing page. It serves the landing page and a `/health` endpoint; the
wallet and miner implementation is not part of this web app yet.

## Run locally

Requires Node.js 20 or newer.

```sh
npm ci
npm run build
npm test
npm start
```

The app listens on port 8080 by default. Set `PORT` to use a different port.
To show a donation link, set `NOWPAYMENTS_DONATION_URL` to an HTTPS donation
URL on `nowpayments.io` or `www.nowpayments.io`. Do not commit credentials or
payment URLs containing private values.

## Deploy to Azure App Service

In the repository's **Settings → Secrets and variables → Actions**, add:

- The `AZURE_WEBAPP_NAME` repository variable with the existing App Service name.
- The `AZURE_WEBAPP_PUBLISH_PROFILE` repository secret with that app's publish
  profile.

The GitHub Actions workflow runs the build and tests on pull requests and
pushes to `master`. It deploys only on pushes or manual runs when
`AZURE_WEBAPP_NAME` is configured.
