import { Layout } from "./layout.js";

type IssuedProps = {
  name: string;
  host: string;
  port: number;
  configuration: string;
  qrcode: string;
  firstMinutes: number;
  idleDays: number;
};

const dataUrl = (type: string, content: string) =>
  `data:${type};base64,${Buffer.from(content).toString("base64")}`;

export const Issued = ({ name, host, port, configuration, qrcode, firstMinutes, idleDays }: IssuedProps) => (
  <Layout title={host}>
    <p class="brand">発行できました</p>
    <h1>{name} の URL</h1>
    <p class="url">https://{host}</p>
    <div class="routes">
      <div class="card route">
        <span class="label">サイト</span>
        <span class="from">https://{host}</span>
        <span class="to">→ PC の 8000 番ポート</span>
      </div>
      <div class="card route">
        <span class="label">Minecraft</span>
        <span class="from">{host}</span>
        <span class="to">→ PC の 25565 番ポート</span>
      </div>
      <div class="card route">
        <span class="label">そのほか(TCP / UDP)</span>
        <span class="from">
          {host}:{port}
        </span>
        <span class="to">→ PC の {port} 番ポート</span>
      </div>
    </div>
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
        <p>
          ほかのゲームやアプリは PC の <code>{port}</code> 番ポートで動かし、接続先として{" "}
          <code>
            {host}:{port}
          </code>{" "}
          を教えます。TCP と UDP のどちらも届きます。
        </p>
        <p>
          UDP で入る人には、先にブラウザで <code>https://{host}</code>{" "}
          を開いてもらってください。開いた端末の回線から 24 時間だけ入れます。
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
        <code>{port}</code> 番以外のポートには届きません。サーバーの設定で待ち受けポートを{" "}
        <code>{port}</code> に変えてください。
      </li>
      <li>
        UDP のゲームに入れないときは、入る人がブラウザで <code>https://{host}</code>{" "}
        を開いてから、もう一度試してもらってください。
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
