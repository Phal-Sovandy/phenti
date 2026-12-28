CREATE TABLE IF NOT EXISTS suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  kind TEXT NOT NULL,
  place_id TEXT,
  name TEXT,
  message TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS suggestions_created_at ON suggestions (created_at);
