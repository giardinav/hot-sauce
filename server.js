import express from 'express';
import cors from 'cors';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

const app = express();
app.use(cors());
app.use(express.json());

const initialSauces = [
  {
    name: 'Sriracha',
    brand: 'Huy Fong Foods',
    heatLevel: 2,
    description: 'Classic garlic chili sauce with a balanced heat',
    rating: 0
  },
  {
    name: 'Tabasco Original',
    brand: 'Tabasco',
    heatLevel: 2,
    description: 'Tangy vinegar-based sauce with cayenne peppers',
    rating: 0
  },
  {
    name: 'The Last Dab',
    brand: 'Hot Ones',
    heatLevel: 5,
    description: 'Pepper X based sauce with extreme heat',
    rating: 0
  },
  {
    name: 'Apple',
    brand: 'Apple',
    heatLevel: 1,
    description: 'A sweet and tangy apple-based hot sauce',
    rating: 0
  }
];

const initDb = async () => {
  try {
    // Create table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sauces (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        brand TEXT NOT NULL,
        heat_level INTEGER NOT NULL,
        description TEXT,
        rating INTEGER DEFAULT 0
      );
    `);

    // Check if empty
    const { rowCount } = await pool.query('SELECT 1 FROM sauces LIMIT 1');
    if (rowCount === 0) {
      console.log('Seeding database...');
      for (const sauce of initialSauces) {
        await pool.query(
          'INSERT INTO sauces (name, brand, heat_level, description, rating) VALUES ($1, $2, $3, $4, $5)',
          [sauce.name, sauce.brand, sauce.heatLevel, sauce.description, sauce.rating]
        );
      }
      console.log('Database seeded.');
    }
  } catch (err) {
    console.error('Error initializing database:', err);
  }
};

initDb();

// Get all sauces
app.get('/api/sauces', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id::text, name, brand, heat_level as "heatLevel", description, rating FROM sauces ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a sauce
app.post('/api/sauces', async (req, res) => {
  const { name, brand, heatLevel, description, rating } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO sauces (name, brand, heat_level, description, rating) VALUES ($1, $2, $3, $4, $5) RETURNING id::text, name, brand, heat_level as "heatLevel", description, rating',
      [name, brand, heatLevel, description, rating !== undefined ? rating : 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a sauce
app.put('/api/sauces/:id', async (req, res) => {
  const { id } = req.params;
  const { name, brand, heatLevel, description, rating } = req.body;

  // Dynamic update query
  // For now, assuming full update or at least rating update which is the main use case
  // But to be flexible, let's just update fields that are present, or expects full object.
  // The frontend sends the full object usually in `handleRatingChange`?
  // Let's check `App.jsx`: `setSauces(sauces.map(sauce => sauce.id === id ? { ...sauce, rating: newRating } : sauce));`
  // It updates local state. I'll change it to send a PUT request.
  // The PUT request usually sends the fields to update.

  try {
      // Simple implementation: Update everything provided, but usually we just want to update rating.
      // Let's first fetch the existing sauce to merge if we want partial updates, or just use COALESCE in SQL.
      // Given the requirement, I'll assume the client sends the updated fields.

      const { rows } = await pool.query(
        `UPDATE sauces SET
           name = COALESCE($1, name),
           brand = COALESCE($2, brand),
           heat_level = COALESCE($3, heat_level),
           description = COALESCE($4, description),
           rating = COALESCE($5, rating)
         WHERE id = $6
         RETURNING id::text, name, brand, heat_level as "heatLevel", description, rating`,
        [name, brand, heatLevel, description, rating, id]
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Sauce not found' });
      }

      res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a sauce
app.delete('/api/sauces/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query('DELETE FROM sauces WHERE id = $1', [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Sauce not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
