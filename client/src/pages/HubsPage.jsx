import { Link } from 'react-router-dom';
import { useFetchList } from '../hooks/useFetchList.js';
import { plural } from '../utils/format.js';

export default function HubsPage() {
  const hubs = useFetchList('/api/hubs');
  if (hubs.loading) return <p className="empty">Загрузка…</p>;
  if (hubs.error) return <p className="form-error" role="alert">{hubs.error.message}</p>;

  return (
    <>
      <section className="page-head">
        <h1>Хабы</h1>
        <p className="page-sub">Тематические разделы блога: выбирайте интересующее направление.</p>
      </section>

      <div className="hubs-grid">
        {hubs.data.items.map((hub) => (
          <Link className="hub-card" key={hub.slug} to={`/hubs/${hub.slug}`}>
            <h2>{hub.title}</h2>
            <p>{hub.description}</p>
            <span className="hub-count">{hub.articlesCount} {plural(hub.articlesCount, ['статья', 'статьи', 'статей'])}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
