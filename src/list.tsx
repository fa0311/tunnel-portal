import { Layout } from "./layout.js";

type ListProps = {
  domain: string;
  tunnels: { name: string; host: string; port: number; remaining: string }[];
};

export const List = ({ domain, tunnels }: ListProps) => (
  <Layout title={`発行済みの一覧 - ${domain}`}>
    <p class="brand">
      <a href="/">{domain}</a>
    </p>
    <h1>発行済みの一覧</h1>
    <p class="lead">
      つながっている間は、期限が自動で延びます。ポートは、サイトと Minecraft 以外のサーバーに使う番号です。
    </p>

    {tunnels.length === 0 ? (
      <p class="card empty">まだひとつも発行されていません。</p>
    ) : (
      <table>
        <thead>
          <tr>
            <th>名前</th>
            <th>URL</th>
            <th>ポート</th>
            <th>期限</th>
          </tr>
        </thead>
        <tbody>
          {tunnels.map(({ name, host, port, remaining }) => (
            <tr>
              <td>{name}</td>
              <td>
                <a href={`https://${host}`}>{host}</a>
              </td>
              <td>
                <code>{port}</code>
              </td>
              <td>{remaining}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </Layout>
);
