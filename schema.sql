CREATE TABLE IF NOT EXISTS sauces (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  heat_level INTEGER NOT NULL,
  description TEXT,
  rating INTEGER DEFAULT 0
);
