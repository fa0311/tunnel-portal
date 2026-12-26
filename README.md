# tunnel-portal

A simple self-hosted take on Cloudflare Tunnel and Tailscale Funnel.

Press a button, import the WireGuard configuration it gives you, and a server on your own machine is on the internet:

```text
https://7.tunnel.example.com  ->  your machine, port 8000   (HTTP and WebSocket)
7.tunnel.example.com          ->  your machine, port 25565  (Minecraft)
7.tunnel.example.com:30007    ->  your machine, port 30007  (any TCP or UDP)
```

No account, no agent to install, no port forwarding on your side. The only client is WireGuard.

## How it works

```text
                        ┌──────────────── your server ────────────────┐
browser ──https──▶ Traefik ──▶ nginx ──▶ 10.8.0.7:8000 ─┐             │
Minecraft ──25565────────────▶ nginx ──▶ 10.8.0.7:25565 ─┤  WireGuard  │ ══▶ the machine
anything ──30007─────────────▶ nginx ──▶ 10.8.0.7:30007 ─┤  (wg-easy)  │     holding client 7
visitor ──https──▶ Traefik ──▶ tunnel-portal ──API──────▶┘             │
                        └─────────────────────────────────────────────┘
```

Three small parts, each doing one thing:

- **[wg-easy](https://github.com/wg-easy/wg-easy)** runs WireGuard and owns every client. Client `10.8.0.7` is number `7`.
- **nginx** sends `<number>.tunnel.example.com` to `10.8.0.<number>`. For Minecraft it reads the server address from the handshake packet, so every client shares port 25565. Raw TCP and UDP carry no name, so there the port picks the client: `30000 + <number>` goes to the same port on `10.8.0.<number>`. UDP is let through only from addresses that opened `https://<number>.tunnel.example.com` in the last 24 hours, so the server cannot be used to reflect traffic at a spoofed address.
- **tunnel-portal** (this repository) is the page with the button.

tunnel-portal itself does three things:

- **Issue**: you type a name and press the button. It creates a wg-easy client that expires in `FIRST_MINUTES` and shows its configuration once, as a download, a QR code and text.
- **List**: `/list` shows every tunnel with its name, address, what is running on it, whether it is connected, how much it has sent and received and time left. For that it tries a TCP connection to ports 8000, 25565 and the client's own port of every connected client when the page is opened, and keeps the answer for 5 seconds.
- **Extend**: every `CHECK_INTERVAL_SECONDS` it moves the expiry of each client that has connected to `IDLE_DAYS` after its latest handshake.
- **Remove**: a client whose expiry has passed is deleted, which frees its number.

So a tunnel nobody connects to is gone after ten minutes, and one that is in use lives until a week after it was last used.

It has no database and no accounts. All state lives in wg-easy, in the expiry of each client. A client without an expiry is never touched, so tunnels made permanent in the wg-easy UI stay.

## Using a tunnel

1. Open the site, type a name and press the button. The name appears on the public list and has to be unused.
2. Save the configuration. It is shown only on that page.
3. Import it into WireGuard and connect.
4. Start a server on port 8000, listening on all interfaces:

   ```sh
   python -m http.server 8000
   ```

5. Open `https://<number>.tunnel.example.com`.

For anything else, listen on port `30000 + <number>` (TCP or UDP) and hand out `<number>.tunnel.example.com:<port>`. The page shows the port. Whoever connects over UDP has to open `https://<number>.tunnel.example.com` in a browser first, which allows their address for 24 hours. It counts even when no site is running and the page is an error.

Connect within `FIRST_MINUTES` (10 minutes) of pressing the button, or the tunnel is removed. After that it stays until `IDLE_DAYS` (7 days) pass without a connection. If it is gone, or the configuration is lost, press the button again. The number changes.

## Setup

[example/](example/) is a complete setup with Traefik in front. Copy it and replace `tunnel.example.com`.

### 1. DNS and certificate

- Point `tunnel.example.com` and `*.tunnel.example.com` at the server.
- The wildcard certificate needs a DNS challenge. The example expects a Traefik certificate resolver named `default` that can do one.
- Open `51820/udp` for WireGuard, `25565/tcp` for Minecraft and `30002-30254` (TCP and UDP) for the per-client ports.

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
| `FIRST_MINUTES` | `10` | Minutes a new client has to connect for the first time. |
| `IDLE_DAYS` | `7` | Days without a connection before a client is removed. |
| `CHECK_INTERVAL_SECONDS` | `60` | How often clients are checked. Keep it well below `FIRST_MINUTES`. |
| `PORT_BASE` | `30000` | Client `<number>` is shown port `PORT_BASE + <number>`. It has to match the ranges in `nginx.conf` and `docker-compose.yml`. |
| `PORT` | `8001` | Listening port. |

## Limits

- **Anyone who can open the page can issue a tunnel**, and whatever they serve appears under your domain. Share it with people you trust, or put authentication in front of it.
- **Ports are fixed**: 8000 for HTTP, 25565 for Minecraft and one more per client for everything else.
- **The per-client port hides the visitor**: the machine sees those connections coming from `10.8.0.1`, and an idle UDP session is dropped after 1 minute. One address gets 20 UDP sessions at 1 MB/s down each.
- **UDP needs a visit first**: the allowed addresses live in nginx memory, so everyone has to open the site again after nginx restarts. Traefik must be the only way to reach nginx on port 8000, because the address is read from its `X-Real-IP` header.
- **The list sees TCP only**: a server that speaks UDP on the per-client port works, but the list cannot tell that it is running.
- **One /24**: numbers 2 to 254.
- **Transfer counts start over when wg-easy restarts.**
- **Handshakes are forgotten when wg-easy restarts.** A connection is missed only if wg-easy restarts before the next check, and that costs nothing while the client keeps connecting.
- **The page is in Japanese.**

## Development

```sh
pnpm install
cp .env.example .env
pnpm dev
pnpm test
```

The code follows [typescript-design-skill](https://github.com/fa0311/typescript-design-skill).
