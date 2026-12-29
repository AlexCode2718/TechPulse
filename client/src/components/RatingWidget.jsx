import { useState } from 'react';
import { api } from '../api/client.js';

export default function RatingWidget({ slug, up, down }) {
  const initial = { up: Number(up) || 0, down: Number(down) || 0 };
  const [counts, setCounts] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const vote = async (kind) => {
    setBusy(true);
    setMsg('');
    setCounts((prev) => ({ ...prev, [kind]: prev[kind] + 1 })); 
    try {
      const res = await api(`/api/articles/${encodeURIComponent(slug)}/vote`, { method: 'POST', body: { kind } });
      setCounts({ up: res.up, down: res.down });
    } catch (err) {
      setCounts(initial); 
      setMsg(err.status === 409 ? 'Ваш голос уже учитывался' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rating-widget" role="group" aria-label="Оцените статью">
      <button type="button" className="vote-btn" disabled={busy} onClick={() => vote('up')} aria-label="Голосовать за статью">
        ▲ <span className="vote-count">{counts.up}</span>
      </button>
      <button type="button" className="vote-btn" disabled={busy} onClick={() => vote('down')} aria-label="Голосовать против статьи">
        ▼ <span className="vote-count">{counts.down}</span>
      </button>
      {msg && <span className="vote-msg" role="status">{msg}</span>}
    </div>
  );
}
