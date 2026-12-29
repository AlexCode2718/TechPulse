'use strict';

const MEDIA = [
  { id: 1, title: 'Обложка: PostgreSQL', description: 'Градиент для статей про БД', image_path: '/uploads/media/cover-postgres.png' },
  { id: 2, title: 'Обложка: React', description: 'Градиент для статей про фронтенд', image_path: '/uploads/media/cover-react.png' },
  { id: 3, title: 'Обложка: Kubernetes', description: 'Градиент для статей про инфраструктуру', image_path: '/uploads/media/cover-k8s.png' },
];

const GRADIENTS = {
  'cover-postgres.png': [[30, 64, 175], [14, 165, 233]],
  'cover-react.png': [[79, 70, 229], [168, 85, 247]],
  'cover-k8s.png': [[15, 118, 110], [59, 130, 246]],
};

const ARTICLES = [
  {
    id: 1,
    title: 'JSONB vs нормализация в PostgreSQL: где ломается гибкость',
    slug: 'jsonb-vs-normalization',
    excerpt: 'JSONB соблазняет «хранить всё целиком». Разбираем, на каких запросах гибкость превращается в техдолг и как выбирать формат колонки.',
    content: `JSONB в PostgreSQL позволяет хранить структурированные данные без отдельной схемы. Это удобно для прототипов: добавили поле — не нужно делать миграцию.

Но у гибкости есть цена. Запросы внутри JSON не используют обычные индексы и планы оптимизатора так же, как нормализованные колонки:

\`\`\`sql
-- плохо: полный scan по containment
SELECT * FROM articles WHERE meta @> '{"hub": "development"}';

-- лучше: выражение-индекс по горячему полю
CREATE INDEX idx_articles_meta_hub ON articles ((meta->>'hub'));
\`\`\`

Правило простое: поля, по которым фильтруем и сортируем, — колонки; остальное — JSONB. Тогда гибкость остаётся там, где она дешёва.`,
    cover_image: '/uploads/media/cover-postgres.png',
    hubs: ['infrastructure', 'development'],
    author_name: 'Иван Петров',
    author_slug: 'ivan-petrov',
    is_published: true,
    published_at: '2026-12-18T09:00:00Z',
    views: 412,
    rating_up: 24,
    rating_down: 2,
    created_at: '2026-12-17T18:00:00Z',
    updated_at: '2026-12-18T09:00:00Z',
  },
  {
    id: 2,
    title: 'React Server Components на практике: что это даёт фронту',
    slug: 'react-server-components-practical',
    excerpt: 'RSC переносят отрисовку части дерева на сервер. Показываем на примере ленты: меньше JS в бандле, данные — прямо в компоненте.',
    content: `Server Components выглядят как обычные компоненты, но исполняются на сервере и не попадают в клиентский бандл.

Типичный компонент ленты:

\`\`\`jsx
async function Feed({ hub }) {
  const articles = await getArticles({ hub }); // прямо в компоненте
  return articles.map((a) => <Card key={a.slug} article={a} />);
}
\`\`\`

Что это даёт: данные читаются colocated-кодом, интерактивные части (кнопки, формы) остаются client components. Граница «server/client» объявляется директивой 'use client'.`,
    cover_image: '/uploads/media/cover-react.png',
    hubs: ['development'],
    author_name: 'Мария Ковалёва',
    author_slug: 'maria-kovaleva',
    is_published: true,
    published_at: '2026-12-16T12:30:00Z',
    views: 356,
    rating_up: 19,
    rating_down: 3,
    created_at: '2026-12-15T20:00:00Z',
    updated_at: '2026-12-16T12:30:00Z',
  },
  {
    id: 3,
    title: 'Пробы Kubernetes: liveness, readiness и startup — без боли',
    slug: 'k8s-probes',
    excerpt: 'Три типа проб отвечают на три разных вопроса. Разбираем типичные ошибки: probe убивает живой под, readiness не учитывает прогрев.',
    content: `Kubernetes спрашивает у пода три вопроса: жив ли (liveness), готов ли принимать трафик (readiness), прогрет ли при старте (startup).

Минимальный рабочий набор:

\`\`\`yaml
livenessProbe:
  httpGet: { path: /api/health, port: 3000 }
  initialDelaySeconds: 10
readinessProbe:
  httpGet: { path: /api/health, port: 3000 }
  periodSeconds: 5
\`\`\`

Главная ошибка — делать liveness зависимым от внешней БД: база моргнула — кластер порезал живые поды. Liveness должен проверять только процесс.`,
    cover_image: '/uploads/media/cover-k8s.png',
    hubs: ['infrastructure'],
    author_name: 'Дмитрий Соколов',
    author_slug: 'dmitry-sokolov',
    is_published: true,
    published_at: '2026-12-14T15:00:00Z',
    views: 289,
    rating_up: 15,
    rating_down: 1,
    created_at: '2026-12-13T19:00:00Z',
    updated_at: '2026-12-14T15:00:00Z',
  },
  {
    id: 4,
    title: 'Первое собеседование junior-разработчика: чек-лист подготовки',
    slug: 'career-first-interview',
    excerpt: 'Что спрашивают на первом собеседовании, как рассказывать о pet-проектах и что делать, если не знаешь ответ.',
    content: `Первое собеседование — это проверка не глубины знаний, а обучаемости и коммуникации.

Чек-лист подготовки:

1. Один pet-проект, который можно показать и объяснить (архитектура, решения, что сломалось).
2. Базовые структуры данных и сложность операций — проговорить вслух.
3. Вопрос «что делать, если не знаешь»: честно сказать «не знаю, но попробую рассуждать».

Уверенность — не знание всего, а спокойствие в незнакомой задаче.`,
    cover_image: null,
    hubs: ['career'],
    author_name: 'Мария Ковалёва',
    author_slug: 'maria-kovaleva',
    is_published: true,
    published_at: '2026-12-12T10:00:00Z',
    views: 501,
    rating_up: 31,
    rating_down: 2,
    created_at: '2026-12-11T17:00:00Z',
    updated_at: '2026-12-12T10:00:00Z',
  },
  {
    id: 5,
    title: 'EXPLAIN ANALYZE за 10 минут: читаем план запроса',
    slug: 'explain-analyze',
    excerpt: 'Seq Scan на таблице в миллион строк — приговор индексу? Учимся читать план: узлы, строки, фактическое время.',
    content: `План запроса читается снизу вверх: листья — это доступ к данным, родительские узлы — соединения и агрегации.

\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT a.title, count(c.id)
FROM articles a LEFT JOIN comments c ON c.article_id = a.id
GROUP BY a.id;
\`\`\`

Смотрите на расхождение estimated vs actual rows: оно почти всегда означает устаревшую статистику или неверную оценку селективности.`,
    cover_image: null,
    hubs: ['infrastructure', 'development'],
    author_name: 'Иван Петров',
    author_slug: 'ivan-petrov',
    is_published: true,
    published_at: '2026-12-10T14:00:00Z',
    views: 344,
    rating_up: 22,
    rating_down: 1,
    created_at: '2026-12-09T18:30:00Z',
    updated_at: '2026-12-10T14:00:00Z',
  },
  {
    id: 6,
    title: 'Container queries: адаптивность от контейнера, а не от экрана',
    slug: 'css-container-queries',
    excerpt: 'Media queries смотрят на вьюпорт, container queries — на ширину родителя. Карточка в сайдбаре и в ленте наконец может быть разной.',
    content: `Карточка в трёхколоночной ленте и в узком сайдбаре — это два разных дизайна, а media query про них ничего не знает.

\`\`\`css
.card-wrap { container-type: inline-size; }
@container (min-width: 420px) {
  .card { flex-direction: row; }
}
\`\`\`

Теперь компонент сам решает, как расклад Contents, в зависимости от места, куда его положили.`,
    cover_image: null,
    hubs: ['development'],
    author_name: 'Мария Ковалёва',
    author_slug: 'maria-kovaleva',
    is_published: true,
    published_at: '2026-12-08T11:00:00Z',
    views: 198,
    rating_up: 12,
    rating_down: 0,
    created_at: '2026-12-07T16:00:00Z',
    updated_at: '2026-12-08T11:00:00Z',
  },
  {
    id: 7,
    title: 'Как ловить переобучение: короткий чек-лист',
    slug: 'ml-overfit-checklist',
    excerpt: 'Train loss падает, validation растёт — модель выучила шум. Пять шагов диагностики и три приёма регуляризации.',
    content: `Переобучение видно по расхождению кривых train и validation loss. Сначала диагностика, потом лечение.

1. Постройте кривые обучения по эпохам.
2. Проверьте утечку: не попал ли validation в train.
3. Уменьшите модель и посмотрите на bias.
4. Регуляризация: L2, dropout, аугментация.
5. Больше данных — самый честный регуляризатор.

\`\`\`python
for epoch in range(n):
    train_loss = train_one_epoch(model)
    val_loss = evaluate(model, val_loader)
    log(epoch, train_loss, val_loss)  # смотрим на расхождение
\`\`\``,
    cover_image: null,
    hubs: ['science'],
    author_name: 'Анна Лебедева',
    author_slug: 'anna-lebedeva',
    is_published: true,
    published_at: '2026-12-05T13:00:00Z',
    views: 167,
    rating_up: 9,
    rating_down: 1,
    created_at: '2026-12-04T15:00:00Z',
    updated_at: '2026-12-05T13:00:00Z',
  },
  {
    id: 8,
    title: 'Культура код-ревью: как давать обратную связь, которую не обидно получать',
    slug: 'team-code-review',
    excerpt: 'Ревью — это разговор о коде, а не приговор автору. Формулировки, приоритеты и правило «критикуем код, а не человека».',
    content: `Плохое ревью превращает команду в очередь за покаянием. Хорошее — ускоряет всех.

Правила:

- Критикуйте код, а не автора: «здесь план упадёт при N» вместо «ты снова это написал».
- Разделяйте blocking и nice-to-have: помечайте явно (nit:, blocking:).
- Спрашивайте, если не поняли intention: «почему здесь map, а не reduce?».

И помните: ревьюер тоже ученик — каждый комментарий кто-то читает.`,
    cover_image: null,
    hubs: ['career'],
    author_name: 'Дмитрий Соколов',
    author_slug: 'dmitry-sokolov',
    is_published: true,
    published_at: '2026-12-02T10:30:00Z',
    views: 233,
    rating_up: 14,
    rating_down: 0,
    created_at: '2026-12-01T14:00:00Z',
    updated_at: '2026-12-02T10:30:00Z',
  },
  {
    id: 9,
    title: 'Черновик: как мы миграции без простоя делали',
    slug: 'zero-downtime-migrations-draft',
    excerpt: 'Черновик заметки о расширении схемы без блокировки таблицы: shadow columns и двойная запись.',
    content: `Черновик в работе. Структура:

1. Добавить колонки с DEFAULT NULL.
2. Двойная запись в старое и новое.
3. Бэкфилл батчами.
4. Переключение чтения и удаление старого.`,
    cover_image: null,
    hubs: ['infrastructure'],
    author_name: 'Иван Петров',
    author_slug: 'ivan-petrov',
    is_published: false,
    published_at: null,
    views: 3,
    rating_up: 0,
    rating_down: 0,
    created_at: '2026-12-20T12:00:00Z',
    updated_at: '2026-12-20T12:00:00Z',
  },
];

const COMMENTS = [
  { id: 1, article_id: 1, nickname: 'db_fan', body: 'Про индекс по выражению — прямо в точку, у нас так же легли.', status: 'published', created_at: '2026-12-18T11:00:00Z' },
  { id: 2, article_id: 1, nickname: 'sql_wizard', body: 'Добавил бы ещё про GIN на jsonb_path_ops, он для containment лучше.', status: 'published', created_at: '2026-12-18T14:20:00Z' },
  { id: 3, article_id: 2, nickname: 'frontend_love', body: 'Наконец-то внятное объяснение границы server/client.', status: 'published', created_at: '2026-12-16T15:00:00Z' },
  { id: 4, article_id: 3, nickname: 'ops_team', body: 'Про liveness и внешнюю БД — боль, у нас так поды порезало.', status: 'published', created_at: '2026-12-14T18:00:00Z' },
  { id: 5, article_id: 5, nickname: 'junior_dev', body: 'Первый раз поняла, что такое estimated rows. Спасибо!', status: 'published', created_at: '2026-12-10T16:00:00Z' },
  { id: 6, article_id: 2, nickname: 'newbie1', body: 'А можно пример с переходом на RSC с нуля?', status: 'pending', created_at: '2026-12-19T09:00:00Z' },
  { id: 7, article_id: 4, nickname: 'reader_x', body: 'Подскажите, а pet-проектом считается учебный проект из курса?', status: 'pending', created_at: '2026-12-19T20:00:00Z' },
];

const MESSAGES = [
  { id: 1, name: 'Ольга', email: 'olga@example.com', phone: null, subject: 'topic', body: 'Предлагаю тему про feature flags: когда они окупаются, а когда превращаются в спагетти условий.', status: 'new', created_at: '2026-12-19T10:00:00Z' },
  { id: 2, name: 'Пётр', email: 'petr@example.com', phone: '+7 (900) 123-45-67', subject: 'erratum', body: 'В статье про EXPLAIN ANALYZE опечатка в названии узла Hash Join, во втором примере.', status: 'in_progress', created_at: '2026-12-18T12:00:00Z' },
  { id: 3, name: 'Елена', email: 'elena@example.com', phone: null, subject: 'cooperation', body: 'Хотели бы обменяться гостевым постом: у нас есть опыт миграции на event sourcing.', status: 'done', created_at: '2026-12-15T09:00:00Z' },
];

module.exports = { MEDIA, ARTICLES, COMMENTS, MESSAGES, GRADIENTS };
