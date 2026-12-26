import { Layout } from "./layout.js";
import type { Running } from "./services.js";

type ListProps = {
  domain: string;
  tunnels: {
    name: string;
    host: string;
    port: number;
    running: Running;
    connection: string;
    sent: string;
    received: string;
    remaining: string;
  }[];
};

const Services = ({ running, port }: { running: Running; port: number }) => {
  if (!running.online) {
    return <span class="muted">-</span>;
  }

  if (!running.site && !running.minecraft && !running.port) {
    return <span class="muted">なし</span>;
  }

  return (
    <>
      {running.site ? <span class="badge">サイト</span> : null}
      {running.minecraft ? <span class="badge">Minecraft</span> : null}
      {running.port ? <span class="badge">ポート {port}</span> : null}
    </>
  );
};

export const List = ({ domain, tunnels }: ListProps) => (
  <Layout title={`発行済みの一覧 - ${domain}`}>
    <p class="brand">
      <a href="/">{domain}</a>
    </p>
    <h1>発行済みの一覧</h1>
    <p class="lead">
      つながっている間は、期限が自動で延びます。「動いているもの」は、いま外から入れるサーバーです。↑ は PC から出た量、↓ は PC に届いた量で、サーバーが最後に再起動してからの合計です。
    </p>

    {tunnels.length === 0 ? (
      <p class="card empty">まだひとつも発行されていません。</p>
    ) : (
      <table>
        <thead>
          <tr>
            <th>名前</th>
            <th>URL</th>
            <th>動いているもの</th>
            <th>接続</th>
            <th>期限</th>
          </tr>
        </thead>
        <tbody>
          {tunnels.map(({ name, host, port, running, connection, sent, received, remaining }) => (
            <tr>
              <td>{name}</td>
              <td>
                <a href={`https://${host}`}>{host}</a>
              </td>
              <td>
                <Services running={running} port={port} />
              </td>
              <td class="nowrap">
                {connection}
                <span class="sub">
                  ↑ {sent} ↓ {received}
                </span>
              </td>
              <td>{remaining}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </Layout>
);
