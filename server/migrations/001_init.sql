CREATE TABLE IF NOT EXISTS admin_users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    failed_attempts INT         NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS articles (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(255) NOT NULL,
    slug         VARCHAR(255) NOT NULL UNIQUE,
    excerpt      TEXT         NOT NULL,
    content      TEXT         NOT NULL,
    cover_image  VARCHAR(500),
    hubs         TEXT[]       NOT NULL DEFAULT '{}',
    author_name  VARCHAR(100) NOT NULL,
    author_slug  VARCHAR(100) NOT NULL,
    is_published BOOLEAN      NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    views        INT          NOT NULL DEFAULT 0,
    rating_up    INT          NOT NULL DEFAULT 0,
    rating_down  INT          NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_articles_feed ON articles (is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_hubs ON articles USING GIN (hubs);

CREATE TABLE IF NOT EXISTS comments (
    id         SERIAL PRIMARY KEY,
    article_id INT          NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    nickname   VARCHAR(50)  NOT NULL,
    body       TEXT         NOT NULL,
    status     VARCHAR(20)  NOT NULL DEFAULT 'pending',
    ip_address INET,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_comments_article ON comments (article_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS media (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    image_path  VARCHAR(500) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(254) NOT NULL,
    phone      VARCHAR(50),
    subject    VARCHAR(100) NOT NULL,
    body       TEXT         NOT NULL,
    consent    BOOLEAN      NOT NULL DEFAULT false,
    status     VARCHAR(20)  NOT NULL DEFAULT 'new',
    ip_address INET,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages (status, created_at DESC);

CREATE TABLE IF NOT EXISTS votes (
    id         SERIAL PRIMARY KEY,
    article_id INT         NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    ip_hash    CHAR(64)    NOT NULL,
    kind       VARCHAR(4)  NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (article_id, ip_hash)
);
