CREATE TABLE IF NOT EXISTS messages (
 id TEXT PRIMARY KEY,
 tenant_id INTEGER NOT NULL,
 site_id INTEGER NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('contact','comment')),
 article_slug TEXT,
 author_name TEXT NOT NULL,
 email TEXT NOT NULL DEFAULT '',
 phone TEXT NOT NULL DEFAULT '',
 content TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','read','handled','spam','approved','rejected')),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS messages_site_status ON messages(tenant_id,site_id,status,created_at);
CREATE INDEX IF NOT EXISTS messages_public_comments ON messages(tenant_id,site_id,kind,article_slug,status,created_at);
CREATE TABLE IF NOT EXISTS message_limits (
 tenant_id INTEGER NOT NULL,
 site_id INTEGER NOT NULL,
 key TEXT NOT NULL,
 window_start INTEGER NOT NULL,
 count INTEGER NOT NULL,
 PRIMARY KEY(tenant_id,site_id,key,window_start)
);
