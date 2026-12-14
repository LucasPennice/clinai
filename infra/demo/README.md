# Demo on the team's laptop

The API, the worker, the HCE and appointment mocks, the MedGemma service and the static web build run in Docker on the laptop, with real Claude and MedGemma 4B served by llama.cpp outside Docker (Metal is not available inside containers). Cloudflare Tunnel publishes them on the team's domain, and a Cloudflare rule lets only the allowed IPs through.

| Hostname | Service |
|---|---|
| `<DEMO_DOMAIN>` | `web`: nginx serving `apps/mobile/clinai/dist` |
| `api.<DEMO_DOMAIN>` | `api`: Express on port 3000 |

Both hostnames are the same site, so the `SameSite=Strict` refresh cookie still works; the API only accepts CORS from `<DEMO_DOMAIN>` and sets the cookie with `Secure`.

## One-time setup

1. Accept the MedGemma terms and download the weights: see `services/medgemma/README.md`, "Local model".
2. Whoever manages the domain's zone in Cloudflare creates a tunnel in the dashboard (Zero Trust → Networks → Tunnels → Create a tunnel → Cloudflared) and adds two public hostnames. The services are the Docker Compose service names, because `cloudflared` runs in the same Compose network:

   | Public hostname | Service |
   |---|---|
   | `<domain>` (no subdomain) | `HTTP` · `web:80` |
   | `api.<domain>` | `HTTP` · `api:3000` |

   The dashboard creates the DNS records. It shows the tunnel token in the install command (`cloudflared service install <token>`): only the token is needed, nothing is installed on the laptop.

3. Fill the demo block of `.env` (see `.env.example`):

   | Variable | Value |
   |---|---|
   | `DEMO_DOMAIN` | The domain, without `api.` |
   | `DEMO_TUNNEL_TOKEN` | The tunnel token from the dashboard |
   | `DEMO_ALLOWED_IPS` | Comma-separated IPs or CIDRs allowed to open the demo |
   | `DEMO_ANTHROPIC_API_KEY` | Real Anthropic API key; local development keeps using the mock in `ANTHROPIC_API_KEY` |
   | `DEMO_R2_ENDPOINT` | `http://demo-s3:9090` keeps studies in the demo's S3 mock; empty uses the R2 bucket of `R2_*` |
   | `CLOUDFLARE_API_TOKEN` | API token with `Zone WAF: Edit` on the zone only, created by whoever manages it |
   | `CLOUDFLARE_ZONE_ID` | The zone id of the domain |

4. Apply the IP rule. It creates or updates one custom WAF rule (`clinai_demo_ip_allowlist`) that blocks both hostnames for every IP outside `DEMO_ALLOWED_IPS`, and leaves the zone's other rules alone. Run it again whenever the list changes.

   ```bash
   npm run demo:ip-allowlist
   ```

## Every demo

```bash
npm run medgemma:local-model       # terminal 1: MedGemma on 127.0.0.1:8090
npm run demo:up                    # builds the web for https://api.<domain>, starts the containers and the tunnel
npm run demo:check                 # walks a whole pre-consultation with real Claude and MedGemma, then resets
npm run demo:reset                 # seed with the sample history and the demo patient's appointment in 20 hours
npm run demo:down
```

`demo:check` runs inside the `api` container (`apps/api/scripts/demoCheck.ts`) and prints one line per step: real Claude, MedGemma on a public chest X-ray (`apps/api/scripts/fixtures/public-chest-xray.png`, CC0 from Wikimedia Commons), tunnel and IP rule, then an appointment for the demo patient 30 minutes ahead, consent, conversation with "Otro" and Claude's follow-ups, chest X-ray, summary, sealed diagnosis, MedGemma interpretation with Claude's comparison and the concordance rating. It stops at the first failing step and resets the demo either way, since it uses the demo patient. Run it before 23:15 clinic time: the appointment must fall today, and the reset seeds today's agenda before the clinic's midnight. `demo:check:local` skips the tunnel steps.

The presenter's script, in Spanish, is `docs/demo.md`.

`npm run demo:up:local` starts the same containers without the tunnel, on `http://localhost:8080` (web) and `http://localhost:3001` (API), to rehearse on the laptop.

The demo has its own Postgres, Redis and S3 mock (`demo-postgres`, `demo-redis`, `demo-s3`, not published to the host), so local development, the Postman suite or a stray worker never touch its data or take its jobs. `migrate` applies the migrations on every start; `npm run demo:reset` seeds.

Behind the tunnel the API trusts the Docker network as a proxy (`TRUST_PROXY=loopback, uniquelocal`), so the audit logs the visitor's IP that `cloudflared` forwards, not the container's.

## Patient app on phones

The patient app is installed from TestFlight (internal testers, no App Review) and Play internal testing, never from the public stores. It points at `https://api.<DEMO_DOMAIN>`. A doctor who signs in on a phone gets *Ingresá desde la web*.

One-time setup, with the team's accounts (not a work account):

1. Expo: the project is `@lucaspennice/clinai` (id and owner in `app.config.ts`). Sign in with `eas login` as `lucaspennice` or a member of the project.
2. API URL for the builds: `eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://api.<DEMO_DOMAIN> --visibility plaintext`.
3. iOS: an Apple Developer account, the app `com.lucaspennice.clinai` in App Store Connect and an App Store Connect API key, uploaded with `eas credentials -p ios`. Add the team to an internal testing group in TestFlight.
4. Android: the app `com.lucaspennice.clinai` in Play Console, one manual upload of the first build (Play requires it), and a service account key with release permissions, uploaded with `eas credentials -p android`. Add the team's emails to the internal testing track.

Every build, from `apps/mobile/clinai`:

```bash
npm run build:demo:ios        # built on EAS, submitted to TestFlight
npm run build:demo:android    # built on this machine, writes builds/clinai-demo.aab
```

The `demo` profile builds for store distribution in EAS's `preview` environment, bumps the build number remotely and submits iOS to TestFlight. The scripts set `EAS_NO_VCS=1` because EAS rejects the repository's SHA-256 commit hashes.

Android is built locally (`eas build --local`, which needs the Android SDK, NDK and JDK 17): on the Free plan's 16 GB EAS worker, compiling `@shopify/react-native-skia`'s C++ runs out of memory and Gradle is killed. Upload `builds/clinai-demo.aab` to the internal testing track in Play Console, or with `eas submit --profile demo --platform android --path builds/clinai-demo.aab` once the service account key is in EAS.
