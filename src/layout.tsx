import { html } from "hono/html";
import type { Child } from "hono/jsx";

const style = `
  :root { color-scheme: light dark; }
  body {
    max-width: 40rem;
    margin: 0 auto;
    padding: 2rem 1rem 4rem;
    font-family: system-ui, sans-serif;
    line-height: 1.8;
  }
  h1 { font-size: 1.6rem; }
  h2 { font-size: 1.1rem; margin-top: 2.5rem; }
  code, pre { font-family: ui-monospace, monospace; font-size: 0.9rem; }
  pre {
    padding: 1rem;
    overflow-x: auto;
    border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
    border-radius: 0.5rem;
  }
  button, .button {
    display: inline-block;
    padding: 0.7rem 1.6rem;
    font: inherit;
    font-weight: 600;
    color: Canvas;
    background: CanvasText;
    border: none;
    border-radius: 0.5rem;
    text-decoration: none;
    cursor: pointer;
  }
  .qrcode { width: 16rem; max-width: 100%; background: white; padding: 0.5rem; border-radius: 0.5rem; }
`;

export const Layout = ({ title, children }: { title: string; children: Child }) => html`<!doctype html>${(
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex" />
      <title>{title}</title>
      <style>{style}</style>
    </head>
    <body>{children}</body>
  </html>
)}`;
