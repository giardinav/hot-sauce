import { useState, useEffect } from 'react';
import { HotSauce } from './components/HotSauce';
import { AddHotSauce } from './components/AddHotSauce';
import './App.css';

function App() {
  const [sauces, setSauces] = useState([]);
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    fetch('/api/sauces')
      .then(res => res.json())
      .then(data => setSauces(data))
      .catch(err => console.error('Error fetching sauces:', err));
  }, []);

  const handleRatingChange = async (id, newRating) => {
    // Optimistic update
    const oldSauces = [...sauces];
    const updatedSauces = sauces.map(sauce =>
      sauce.id === id ? { ...sauce, rating: newRating } : sauce
    );
    setSauces(updatedSauces);

    try {
      const res = await fetch(`/api/sauces/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating: newRating }),
      });

      if (!res.ok) {
        throw new Error('Failed to update rating');
      }
    } catch (err) {
      console.error(err);
      setSauces(oldSauces); // Revert on error
    }
  };

  const handleAddSauce = async (newSauce) => {
    try {
      const res = await fetch('/api/sauces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSauce),
      });

      if (res.ok) {
        const savedSauce = await res.json();
        setSauces([...sauces, savedSauce]);
      }
    } catch (err) {
      console.error('Error adding sauce:', err);
    }
  };

  const handleDeleteSauce = async (id) => {
    // Optimistic update
    const oldSauces = [...sauces];
    setSauces(sauces.filter(sauce => sauce.id !== id));

    try {
      const res = await fetch(`/api/sauces/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete sauce');
      }
    } catch (err) {
      console.error(err);
      setSauces(oldSauces); // Revert on error
    }
  };

  const sortedSauces = [...sauces].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'rating':
        return b.rating - a.rating;
      case 'heat':
        return b.heatLevel - a.heatLevel;
      default:
        return 0;
    }
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌶️ Hot Sauce Rater</h1>
        <p>Rate and track your favorite hot sauces</p>
      </header>

      <div className="container">
        <div className="controls">
          <AddHotSauce onAdd={handleAddSauce} />
          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">Name</option>
              <option value="rating">Rating</option>
              <option value="heat">Heat Level</option>
            </select>
          </div>
        </div>

        <div className="sauce-grid">
          {sortedSauces.map(sauce => (
            <HotSauce
              key={sauce.id}
              sauce={sauce}
              onRatingChange={handleRatingChange}
              onDelete={handleDeleteSauce}
            />
          ))}
        </div>

        {sauces.length === 0 && (
          <div className="empty-state">
            <p>No hot sauces yet. Add your first one above!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
