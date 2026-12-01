import { Layout } from "./layout.js";

type IssuedProps = {
  host: string;
  configuration: string;
  qrcode: string;
  idleDays: number;
};

const dataUrl = (type: string, content: string) =>
  `data:${type};base64,${Buffer.from(content).toString("base64")}`;

export const Issued = ({ host, configuration, qrcode, idleDays }: IssuedProps) => (
  <Layout title={host}>
    <h1>{host}</h1>
    <p>
      発行しました。この画面を閉じると設定は二度と表示されないので、今のうちに保存してください。
      {idleDays} 日間接続がないと無効になります。
    </p>

    <h2>届き先</h2>
    <ul>
      <li>
        Web: <code>https://{host}</code> → PC の <code>8000</code> 番ポート
      </li>
      <li>
        Minecraft: <code>{host}</code> → PC の <code>25565</code> 番ポート
      </li>
    </ul>

    <h2>設定ファイル</h2>
    <p>
      <a class="button" download="tunnel.conf" href={dataUrl("text/plain", configuration)}>
        tunnel.conf をダウンロード
      </a>
    </p>
    <pre>{configuration}</pre>

    <h2>QR コード</h2>
    <img class="qrcode" alt="設定の QR コード" src={dataUrl("image/svg+xml", qrcode)} />

    <p>
      <a href="/">戻る</a>
    </p>
  </Layout>
);
