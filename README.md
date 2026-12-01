# tunnel-portal

A one-page site that hands out [wg-easy](https://github.com/wg-easy/wg-easy) clients to anyone who presses the button.

- **Issue**: the button creates a client that expires after `IDLE_DAYS` and shows its configuration once, as text, a download and a QR code.
- **Extend**: every `CHECK_INTERVAL_MINUTES` the expiry of each client that has connected is moved to `IDLE_DAYS` after its latest handshake.
- **Disable**: a client that stays away runs into its expiry, and wg-easy disables it.

It keeps no state of its own. Everything else (enabling, deleting, clients that never expire) is done in the wg-easy UI.
Clients without an expiry are never touched.

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `TUNNEL_DOMAIN` | required | Shown as `<number>.<TUNNEL_DOMAIN>`, where the number is the last octet of the client address. |
| `WG_EASY_USERNAME` | required | wg-easy admin user. |
| `WG_EASY_PASSWORD` | required | Its password. Two-factor authentication must be off, since the API is called with Basic auth. |
| `WG_EASY_URL` | `http://localhost:51821` | wg-easy address. |
| `IDLE_DAYS` | `30` | Days without a connection before a client is disabled. |
| `CHECK_INTERVAL_MINUTES` | `60` | How often handshakes are checked. |
| `PORT` | `8001` | Listening port. |

## Run

```yaml
services:
  tunnel-portal:
    image: ghcr.io/fa0311/tunnel-portal:latest
    restart: unless-stopped
    network_mode: "service:wg-easy"
    environment:
      TUNNEL_DOMAIN: tunnel.example.com
    env_file:
      - .env
```

Routing `<number>.<TUNNEL_DOMAIN>` to the client is not part of this project.

## Development

```sh
pnpm install
cp .env.example .env
pnpm dev
pnpm test
```
