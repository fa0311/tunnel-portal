# tunnel-portal

A simple self-hosted take on Cloudflare Tunnel and Tailscale Funnel.

Press a button, import the WireGuard configuration it gives you, and a server on your own machine is on the internet:

```text
https://7.tunnel.example.com  ->  your machine, port 8000   (HTTP and WebSocket)
7.tunnel.example.com          ->  your machine, port 25565  (Minecraft)
```

No account, no agent to install, no port forwarding on your side. The only client is WireGuard.

## How it works

```text
                        ┌──────────────── your server ────────────────┐
browser ──https──▶ Traefik ──▶ nginx ──▶ 10.8.0.7:8000 ─┐             │
Minecraft ──25565────────────▶ nginx ──▶ 10.8.0.7:25565 ─┤  WireGuard  │ ══▶ the machine
                                                         │  (wg-easy)  │     holding client 7
visitor ──https──▶ Traefik ──▶ tunnel-portal ──API──────▶┘             │
                        └─────────────────────────────────────────────┘
```

Three small parts, each doing one thing:

- **[wg-easy](https://github.com/wg-easy/wg-easy)** runs WireGuard and owns every client. Client `10.8.0.7` is number `7`.
- **nginx** sends `<number>.tunnel.example.com` to `10.8.0.<number>`. For Minecraft it reads the server address from the handshake packet, so every client shares port 25565.
- **tunnel-portal** (this repository) is the page with the button.

tunnel-portal itself does three things:

- **Issue**: the button creates a wg-easy client that expires in `IDLE_DAYS` and shows its configuration once, as text, a download and a QR code.
- **Extend**: every `CHECK_INTERVAL_MINUTES` it moves the expiry of each client that has connected to `IDLE_DAYS` after its latest handshake.
- **Disable**: a client that stays away runs into its expiry, and wg-easy disables it. Nothing here has to do that.

It has no database and no accounts. All state lives in wg-easy, and everything else (enabling a client again, deleting, making one permanent) is done in the wg-easy UI. A client without an expiry is never touched.

## Using a tunnel

1. Open the site and press the button.
2. Save the configuration. It is shown only on that page.
3. Import it into WireGuard and connect.
4. Start a server on port 8000, listening on all interfaces:

   ```sh
   python -m http.server 8000
   ```

5. Open `https://<number>.tunnel.example.com`.

A tunnel is disabled after `IDLE_DAYS` without a connection. If that happens, or the configuration is lost, press the button again. The number changes.

## Setup

[example/](example/) is a complete setup with Traefik in front. Copy it and replace `tunnel.example.com`.

### 1. DNS and certificate

- Point `tunnel.example.com` and `*.tunnel.example.com` at the server.
- The wildcard certificate needs a DNS challenge. The example expects a Traefik certificate resolver named `default` that can do one.
- Open `51820/udp` for WireGuard and `25565/tcp` for Minecraft.

### 2. Start wg-easy and configure it

```sh
cp .env.example .env
docker compose up -d wg-easy
```

Open the wg-easy UI, create the admin user, then set:

- **Admin → Config**: host and port clients connect to, allowed IPs `10.8.0.1/32`, persistent keepalive `25`.
  With these allowed IPs only tunnel traffic goes through WireGuard, and the keepalive keeps the tunnel open behind NAT.
- **Admin → Hooks**, so clients can reach neither each other nor the server:

  ```text
  PostUp = iptables -P FORWARD DROP; iptables -A INPUT -i wg0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT; iptables -A INPUT -i wg0 -j DROP
  PostDown = iptables -D INPUT -i wg0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT; iptables -D INPUT -i wg0 -j DROP
  ```

Two-factor authentication must stay off for the admin user, since tunnel-portal calls the API with Basic auth.

### 3. Start the rest

Put the admin user and password into `.env`, then:

```sh
docker compose up -d
```

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `TUNNEL_DOMAIN` | required | Shown as `<number>.<TUNNEL_DOMAIN>`. The number is the last octet of the client address. |
| `WG_EASY_USERNAME` | required | wg-easy admin user. |
| `WG_EASY_PASSWORD` | required | Its password. |
| `WG_EASY_URL` | `http://localhost:51821` | wg-easy address. The default fits a shared network namespace. |
| `IDLE_DAYS` | `30` | Days without a connection before a client is disabled. |
| `CHECK_INTERVAL_MINUTES` | `60` | How often handshakes are checked. |
| `PORT` | `8001` | Listening port. |

## Limits

- **Anyone who can open the page can issue a tunnel**, and whatever they serve appears under your domain. Share it with people you trust, or put authentication in front of it.
- **Ports are fixed**: 8000 for HTTP and 25565 for Minecraft.
- **One /24**: numbers 2 to 254. Disabled clients keep their number until they are deleted in wg-easy.
- **Handshakes are forgotten when wg-easy restarts.** A connection is missed only if wg-easy restarts before the next check, and one missed check costs nothing while the client keeps connecting.
- **The page is in Japanese.**

## Development

```sh
pnpm install
cp .env.example .env
pnpm dev
pnpm test
```

The code follows [typescript-design-skill](https://github.com/fa0311/typescript-design-skill).
