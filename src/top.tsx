import { Layout } from "./layout.js";

type TopProps = {
  domain: string;
  portBase: number;
  firstMinutes: number;
  idleDays: number;
  error?: string;
};

export const Top = ({ domain, portBase, firstMinutes, idleDays, error }: TopProps) => (
  <Layout title={domain}>
    <p class="brand">{domain}</p>
    <h1>自分の PC のサーバーを、URL ひとつで友達に見せる</h1>
    <p class="lead">
      PC で動かしているサイトや Minecraft、そのほかのゲームサーバーに、外から入れる URL を発行します。ルーターの設定は要りません。
    </p>

    <form class="cta" method="post" action="/issue">
      {error === undefined ? null : <p class="warn">{error}</p>}
      <label for="name">名前</label>
      <input id="name" name="name" type="text" required maxlength={32} placeholder="例: マイクラ鯖" />
      <button type="submit">自分用の URL をもらう</button>
      <p class="muted">
        登録は要りません。名前は <a href="/list">発行済みの一覧</a> に表示されます。ほかの人と同じ名前は使えません。
      </p>
    </form>

    <h2>こうなります</h2>
    <div class="routes">
      <div class="card route">
        <span class="label">サイト</span>
        <span class="from">https://5.{domain}</span>
        <span class="to">→ あなたの PC の localhost:8000 が見える</span>
      </div>
      <div class="card route">
        <span class="label">Minecraft</span>
        <span class="from">5.{domain}</span>
        <span class="to">→ あなたの PC のサーバーに入れる</span>
      </div>
      <div class="card route">
        <span class="label">そのほか(TCP / UDP)</span>
        <span class="from">
          5.{domain}:{portBase + 5}
        </span>
        <span class="to">→ あなたの PC の {portBase + 5} 番ポートに届く</span>
      </div>
    </div>
    <p class="muted">
      「5」のところは、発行するたびに決まる自分の番号です。ポートは {portBase} に自分の番号を足した数で、ひとり 1 つ使えます。
    </p>

    <h2>やること</h2>
    <ol class="steps">
      <li class="card">
        <strong>名前を入れてボタンを押す</strong>
        <p>自分用の URL と設定ファイルが出てきます。</p>
      </li>
      <li class="card">
        <strong>WireGuard に設定ファイルを入れる</strong>
        <p>
          <a href="https://www.wireguard.com/install/">WireGuard</a> は無料のアプリです。読み込んで有効にするだけです。
        </p>
      </li>
      <li class="card">
        <strong>URL を友達に教える</strong>
        <p>WireGuard を有効にしている間、PC のサーバーに外から入れます。</p>
      </li>
    </ol>

    <h2>知っておくこと</h2>
    <ul class="plain">
      <li>設定ファイルは、ボタンを押した直後の画面でしか受け取れません。</li>
      <li>発行から {firstMinutes} 分以内に WireGuard でつながないと、その URL は消えます。</li>
      <li>一度つなげば、最後に使ってから {idleDays} 日間は使えます。消えたら、もう一度ボタンを押してください。</li>
      <li>
        残りの期限は <a href="/list">発行済みの一覧</a> で見られます。
      </li>
      <li>UDP で入る人は、先にブラウザで URL を開く必要があります。開いてから 24 時間入れます。</li>
    </ul>
  </Layout>
);
