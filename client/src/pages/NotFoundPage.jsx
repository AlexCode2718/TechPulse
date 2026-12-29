import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="error-page">
      <h1>404</h1>
      <p>Такой страницы нет — возможно, статья скрыта или адрес измен.</p>
      <Link className="btn" to="/">Вернуться в ленту</Link>
    </section>
  );
}
