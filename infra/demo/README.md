# Demo on the team's laptop

The API, the worker, the HCE and appointment mocks, the MedGemma service and the static web build run in Docker on the laptop, with real Claude and MedGemma 4B served by llama.cpp outside Docker (Metal is not available inside containers). Cloudflare Tunnel publishes them on the team's domain, and a Cloudflare rule lets only the allowed IPs through.

| Hostname | Service |
|---|---|
| `app.<DEMO_DOMAIN>` | `web`: nginx serving `apps/mobile/clinai/dist` |
| `api.<DEMO_DOMAIN>` | `api`: Express on port 3000 |

Both hostnames are the same site, so the `SameSite=Strict` refresh cookie still works; the API only accepts CORS from `app.<DEMO_DOMAIN>` and sets the cookie with `Secure`.

## One-time setup

1. Accept the MedGemma terms and download the weights: see `services/medgemma/README.md`, "Local model".
2. Create the tunnel with your Cloudflare account (the domain must be a zone in that account):

   ```bash
   brew install cloudflared
   cloudflared tunnel login
   cloudflared tunnel create clinai-demo                 # prints the tunnel id, writes ~/.cloudflared/<id>.json
   cloudflared tunnel route dns clinai-demo app.<domain>
   cloudflared tunnel route dns clinai-demo api.<domain>
   ```

3. Fill the demo block of `.env` (see `.env.example`):

   | Variable | Value |
   |---|---|
   | `DEMO_DOMAIN` | The domain, without `app.` or `api.` |
   | `DEMO_TUNNEL_ID` | The id `cloudflared tunnel create` printed |
   | `DEMO_ALLOWED_IPS` | Comma-separated IPs or CIDRs allowed to open the demo |
   | `DEMO_ANTHROPIC_API_KEY` | Real Anthropic API key; local development keeps using the mock in `ANTHROPIC_API_KEY` |
   | `DEMO_R2_ENDPOINT` | `http://s3:9090` keeps studies in the local S3 mock; empty uses the R2 bucket of `R2_*` |
   | `CLOUDFLARE_API_TOKEN` | API token with `Zone WAF: Edit` on the zone |
   | `CLOUDFLARE_ZONE_ID` | The zone id of the domain |

4. Apply the IP rule. It creates or updates one custom WAF rule (`clinai_demo_ip_allowlist`) that blocks both hostnames for every IP outside `DEMO_ALLOWED_IPS`, and leaves the zone's other rules alone. Run it again whenever the list changes.

   ```bash
   npm run demo:ip-allowlist
   ```

## Every demo

```bash
npm run medgemma:local-model       # terminal 1: MedGemma on 127.0.0.1:8090
npm run demo:up                    # builds the web for https://api.<domain>, starts the containers and the tunnel
npm run demo:down
```

`npm run demo:up:local` starts the same containers without the tunnel, on `http://localhost:8080` (web) and `http://localhost:3001` (API), to rehearse on the laptop.

The containers share Postgres, Redis and the S3 mock with local development (`npm run infra:up`): running the Postman suite resets the demo data. `migrate` applies the migrations on every start but does not seed.

Behind the tunnel the API trusts the Docker network as a proxy (`TRUST_PROXY=loopback, uniquelocal`), so the audit logs the visitor's IP that `cloudflared` forwards, not the container's.

## Patient app on phones

The patient app is installed from TestFlight (internal testers, no App Review) and Play internal testing, never from the public stores. It points at `https://api.<DEMO_DOMAIN>`. A doctor who signs in on a phone gets *Ingresá desde la web*.

One-time setup, with the team's accounts (not a work account):

1. Expo: `eas login`, then `eas init` in `apps/mobile/clinai`. `app.config.ts` reads the project id and the account from `EAS_PROJECT_ID` and `EAS_OWNER` in the shell, so the repo does not pin anyone's Expo account.
2. API URL for the builds: `eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://api.<DEMO_DOMAIN> --visibility plaintext`.
3. iOS: an Apple Developer account, the app `com.clinai.app` in App Store Connect and an App Store Connect API key, uploaded with `eas credentials -p ios`. Add the team to an internal testing group in TestFlight.
4. Android: the app `com.clinai.app` in Play Console, one manual upload of the first build (Play requires it), and a service account key with release permissions, uploaded with `eas credentials -p android`. Add the team's emails to the internal testing track.

Every build (from `apps/mobile/clinai`, with `EAS_PROJECT_ID` and `EAS_OWNER` exported):

```bash
eas build --profile demo --platform ios --auto-submit        # TestFlight
eas build --profile demo --platform android --auto-submit    # Play internal testing
```

The `demo` profile builds for store distribution in EAS's `preview` environment, bumps the build number remotely and submits iOS to TestFlight and Android to the `internal` track.
