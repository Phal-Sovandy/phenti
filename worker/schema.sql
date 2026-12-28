CREATE TABLE IF NOT EXISTS suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  kind TEXT NOT NULL,
  place_id TEXT, -- a correction: the place on the map
  name TEXT, -- who sent it
  message TEXT NOT NULL,
  new_place TEXT, -- a new place: its name
  province TEXT, -- a new place: its province
  location TEXT -- a new place: its Google Maps address
);
CREATE INDEX IF NOT EXISTS suggestions_created_at ON suggestions (created_at);
