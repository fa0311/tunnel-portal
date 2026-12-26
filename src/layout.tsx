import { html, raw } from "hono/html";
import type { Child } from "hono/jsx";

const style = `
  :root {
    color-scheme: light dark;
    --bg: light-dark(#f6f7f9, #101216);
    --card: light-dark(#ffffff, #191c22);
    --text: light-dark(#1b1f27, #e8eaee);
    --muted: light-dark(#5d6675, #9aa3b2);
    --line: light-dark(#e2e5ea, #2a2f38);
    --accent: light-dark(#2f6fed, #6f9dff);
    --on-accent: light-dark(#ffffff, #0d1220);
    --warn-bg: light-dark(#fff6df, #33290f);
    --warn-line: light-dark(#f0cf7a, #6b5518);
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 3rem 1.25rem 5rem;
    font-family: system-ui, sans-serif;
    line-height: 1.75;
    color: var(--text);
    background: var(--bg);
  }
  main { max-width: 42rem; margin: 0 auto; }
  a { color: var(--accent); }
  code { font-family: ui-monospace, monospace; font-size: 0.92em; overflow-wrap: anywhere; }
  .brand { margin: 0; font-size: 0.95rem; font-weight: 600; color: var(--muted); }
  h1 { margin: 0.4rem 0 0.8rem; font-size: 2rem; line-height: 1.35; text-wrap: balance; }
  .lead { margin: 0; font-size: 1.05rem; color: var(--muted); }
  h2 { margin: 3rem 0 1rem; font-size: 1.15rem; }
  .muted { color: var(--muted); font-size: 0.92rem; }

  button, .button {
    display: inline-block;
    padding: 0.85rem 1.8rem;
    font: inherit;
    font-weight: 700;
    color: var(--on-accent);
    background: var(--accent);
    border: none;
    border-radius: 0.6rem;
    text-decoration: none;
    cursor: pointer;
  }
  button:hover, .button:hover { filter: brightness(1.08); }
  .cta { display: grid; gap: 0.5rem; justify-items: start; margin: 1.8rem 0 0; }
  .cta label { font-size: 0.9rem; font-weight: 600; }
  .cta input {
    width: min(100%, 22rem);
    margin-bottom: 0.5rem;
    padding: 0.7rem 0.9rem;
    font: inherit;
    color: var(--text);
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 0.6rem;
  }
  .cta input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
  .cta .muted { margin: 0.2rem 0 0; }
  .cta .warn { margin: 0 0 0.5rem; }
  .brand a { color: inherit; text-decoration: none; }

  table {
    width: 100%;
    margin-top: 1.8rem;
    border-collapse: collapse;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 0.8rem;
    overflow: hidden;
    border-style: hidden;
    box-shadow: 0 0 0 1px var(--line);
  }
  th, td { padding: 0.75rem 1rem; text-align: left; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
  th { font-size: 0.85rem; color: var(--muted); }
  tr:last-child td { border-bottom: none; }
  td:last-child, th:last-child { white-space: nowrap; }
  .nowrap { white-space: nowrap; }
  .sub { display: block; font-size: 0.85rem; color: var(--muted); }
  .badge {
    display: inline-block;
    margin: 0.1rem 0.3rem 0.1rem 0;
    padding: 0 0.65rem;
    font-size: 0.85rem;
    font-weight: 600;
    white-space: nowrap;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 999px;
  }
  .empty { margin-top: 1.8rem; color: var(--muted); }

  .card {
    padding: 1.1rem 1.3rem;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 0.8rem;
  }
  .card > :first-child { margin-top: 0; }
  .card > :last-child { margin-bottom: 0; }

  .steps { display: grid; gap: 0.8rem; margin: 0; padding: 0; list-style: none; counter-reset: step; }
  .steps > li {
    display: grid;
    grid-template-columns: 2.2rem 1fr;
    gap: 0.2rem 0.9rem;
    counter-increment: step;
  }
  .steps > li::before {
    content: counter(step);
    grid-row: span 2;
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    font-weight: 700;
    color: var(--on-accent);
    background: var(--accent);
    border-radius: 50%;
  }
  .steps strong { align-self: center; font-size: 1.02rem; }
  .steps p, .steps .more { grid-column: 2; margin: 0; color: var(--muted); }
  .steps .button { margin: 0.5rem 0 0.2rem; }

  .routes { display: grid; gap: 0.8rem; }
  .url + .routes { margin-bottom: 1.2rem; }
  .route { display: grid; gap: 0.3rem; }
  .route .label { font-size: 0.85rem; font-weight: 600; color: var(--muted); }
  .route .from { font-family: ui-monospace, monospace; font-weight: 600; overflow-wrap: anywhere; }
  .route .to { color: var(--muted); }

  .url {
    margin: 1.2rem 0;
    padding: 1rem 1.3rem;
    font-family: ui-monospace, monospace;
    font-size: 1.25rem;
    font-weight: 700;
    overflow-wrap: anywhere;
    background: var(--card);
    border: 2px solid var(--accent);
    border-radius: 0.8rem;
  }
  .warn {
    padding: 0.8rem 1.1rem;
    background: var(--warn-bg);
    border: 1px solid var(--warn-line);
    border-radius: 0.6rem;
  }
  details { margin-top: 0.6rem; }
  summary { cursor: pointer; color: var(--accent); }
  pre {
    margin: 0.8rem 0 0;
    padding: 0.9rem 1rem;
    overflow-x: auto;
    font-family: ui-monospace, monospace;
    font-size: 0.85rem;
    line-height: 1.6;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 0.5rem;
  }
  .qrcode { display: block; width: 14rem; max-width: 100%; padding: 0.5rem; background: white; border-radius: 0.5rem; }
  ul.plain { margin: 0; padding-left: 1.2rem; }
  ul.plain li { margin: 0.35rem 0; }
`;

export const Layout = ({ title, children }: { title: string; children: Child }) => html`<!doctype html>${(
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex" />
      <title>{title}</title>
      <style>{raw(style)}</style>
    </head>
    <body>
      <main>{children}</main>
    </body>
  </html>
)}`;
