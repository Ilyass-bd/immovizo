CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  slot TEXT NOT NULL,
  phone TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS visits_phone ON visits (phone, created_at);
-- Two confirmed visits can never share an hour.
CREATE UNIQUE INDEX IF NOT EXISTS visits_taken ON visits (slot) WHERE status = 'confirmed';
CREATE TABLE IF NOT EXISTS homes (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  contact TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS notes_contact ON notes (contact, created_at);

-- Wrong passwords of the last ten minutes (see worker/guard.js).
CREATE TABLE IF NOT EXISTS login_fails (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS login_fails_who ON login_fails (who);
