import express from 'express';
import cors from 'cors';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

// Get all sauces
app.get('/api/sauces', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sauces ORDER BY id');
    const sauces = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      brand: row.brand,
      heatLevel: row.heat_level,
      description: row.description,
      rating: row.rating
    }));
    res.json(sauces);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a new sauce
app.post('/api/sauces', async (req, res) => {
  const { name, brand, heatLevel, description, rating } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO sauces (name, brand, heat_level, description, rating) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, brand, heatLevel, description, rating || 0]
    );
    const row = result.rows[0];
    res.status(201).json({
      id: row.id,
      name: row.name,
      brand: row.brand,
      heatLevel: row.heat_level,
      description: row.description,
      rating: row.rating
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a sauce (rating)
app.put('/api/sauces/:id', async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (rating === undefined) {
       return res.status(400).json({ error: 'Rating is required' });
  }

  try {
    const result = await pool.query(
      'UPDATE sauces SET rating = $1 WHERE id = $2 RETURNING *',
      [rating, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sauce not found' });
    }

    const row = result.rows[0];
    res.json({
      id: row.id,
      name: row.name,
      brand: row.brand,
      heatLevel: row.heat_level,
      description: row.description,
      rating: row.rating
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a sauce
app.delete('/api/sauces/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM sauces WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sauce not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
