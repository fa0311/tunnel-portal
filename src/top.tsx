import { Layout } from "./layout.js";

export const Top = ({ domain, idleDays }: { domain: string; idleDays: number }) => (
  <Layout title={domain}>
    <h1>{domain}</h1>
    <p>
      自分の PC で動かしているサーバーを、ポート開放なしでインターネットに公開できます。
      WireGuard で繋ぐと番号がひとつ割り当てられ、その番号のホスト名が自分の PC に届きます。
    </p>

    <h2>届き先</h2>
    <ul>
      <li>
        Web: <code>https://番号.{domain}</code> → PC の <code>8000</code> 番ポート(WebSocket も可)
      </li>
      <li>
        Minecraft: <code>番号.{domain}</code> → PC の <code>25565</code> 番ポート
      </li>
    </ul>

    <h2>使い方</h2>
    <ol>
      <li>下のボタンで設定を発行する。</li>
      <li>設定を WireGuard に読み込んで接続する。</li>
      <li>
        PC でサーバーを起動する。例: <code>python -m http.server 8000</code>
      </li>
    </ol>

    <h2>発行</h2>
    <p>
      設定は発行した画面でしか表示されません。{idleDays} 日間接続がないと無効になります。
      なくしたときや無効になったときは、もう一度発行してください(番号は変わります)。
    </p>
    <form method="post" action="/issue">
      <button type="submit">設定を発行する</button>
    </form>
  </Layout>
);
