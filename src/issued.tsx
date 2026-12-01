import { Layout } from "./layout.js";

type IssuedProps = {
  name: string;
  host: string;
  configuration: string;
  qrcode: string;
  firstMinutes: number;
  idleDays: number;
};

const dataUrl = (type: string, content: string) =>
  `data:${type};base64,${Buffer.from(content).toString("base64")}`;

export const Issued = ({ name, host, configuration, qrcode, firstMinutes, idleDays }: IssuedProps) => (
  <Layout title={host}>
    <p class="brand">発行できました</p>
    <h1>{name} の URL</h1>
    <p class="url">https://{host}</p>
    <p class="warn">
      <strong>{firstMinutes} 分以内に 2 まで済ませてください。</strong>
      つながないままだと、この URL は消えます。この画面を閉じると設定ファイルは受け取れなくなります。
    </p>

    <h2>あと 3 つ</h2>
    <ol class="steps">
      <li class="card">
        <strong>設定ファイルを受け取る</strong>
        <p>
          <a class="button" download="tunnel.conf" href={dataUrl("text/plain", configuration)}>
            tunnel.conf をダウンロード
          </a>
        </p>
        <div class="more">
          <details>
            <summary>スマホで使う(QR コード)</summary>
            <p>WireGuard アプリの「QR コードから作成」で読み取ります。</p>
            <img class="qrcode" alt="設定の QR コード" src={dataUrl("image/svg+xml", qrcode)} />
          </details>
          <details>
            <summary>中身を見る</summary>
            <pre>{configuration}</pre>
          </details>
        </div>
      </li>
      <li class="card">
        <strong>WireGuard で有効にする</strong>
        <p>
          <a href="https://www.wireguard.com/install/">WireGuard</a> を開き、「ファイルからトンネルをインポート」で
          tunnel.conf を選んで「有効化」を押します。
        </p>
      </li>
      <li class="card">
        <strong>サーバーを動かして、URL を教える</strong>
        <p>
          サイトは PC の <code>8000</code> 番ポートで動かします。試すだけなら{" "}
          <code>python -m http.server 8000</code> で十分です。
        </p>
        <p>
          Minecraft はいつも通り起動し、接続先として <code>{host}</code> を教えます。
        </p>
      </li>
    </ol>

    <h2>うまくいかないとき</h2>
    <ul class="plain">
      <li>WireGuard が有効になっているか確認する。</li>
      <li>
        サーバーが <code>localhost</code> だけで待ち受けていると届きません。<code>0.0.0.0</code>{" "}
        で待ち受けてください(Vite なら <code>--host</code>)。
      </li>
      <li>
        発行から {firstMinutes} 分以内につながなかったときと、{idleDays} 日使わなかったときは URL が消えます。
        最初のページでもう一度発行してください。
      </li>
    </ul>

    <p class="muted">
      <a href="/list">発行済みの一覧</a> ・ <a href="/">最初のページ</a>
    </p>
  </Layout>
);
