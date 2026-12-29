export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let p = 1; p <= totalPages; p += 1) pages.push(p);
  return (
    <nav className="admin-pagination" aria-label="Пагинация">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>←</button>
      {pages.map((p) => (
        <button key={p} type="button" className={p === page ? 'current' : ''} onClick={() => onChange(p)}>{p}</button>
      ))}
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>→</button>
    </nav>
  );
}
