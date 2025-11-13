import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { HotSauce } from './components/HotSauce';
import { AddHotSauce } from './components/AddHotSauce';
import './App.css';

const initialSauces = [
  {
    id: '1',
    name: 'Sriracha',
    brand: 'Huy Fong Foods',
    heatLevel: 2,
    description: 'Classic garlic chili sauce with a balanced heat',
    rating: 0
  },
  {
    id: '2',
    name: 'Tabasco Original',
    brand: 'Tabasco',
    heatLevel: 2,
    description: 'Tangy vinegar-based sauce with cayenne peppers',
    rating: 0
  },
  {
    id: '3',
    name: 'The Last Dab',
    brand: 'Hot Ones',
    heatLevel: 5,
    description: 'Pepper X based sauce with extreme heat',
    rating: 0
  },
  {
    id: '4',
    name: 'Crema Macha',
    brand: 'Savir Foods',
    heatLevel: 1,
    description: 'Austin-based Savir Foods continues their plant-based focus with Crema Macha, a vegan aioli-style dipping sauce. Made with avocado oil, Peruvian limo and amarillo chiles, garlic, and toasted sesame seeds, this nutty, savory crema is endlessly dippable - a must for tacos, fries, and sandwiches.',
    rating: 0
  }
];

function App() {
  const [sauces, setSauces] = useLocalStorage('hotSauces', initialSauces);
  const [sortBy, setSortBy] = useState('name');

  const handleRatingChange = (id, newRating) => {
    setSauces(sauces.map(sauce =>
      sauce.id === id ? { ...sauce, rating: newRating } : sauce
    ));
  };

  const handleAddSauce = (newSauce) => {
    setSauces([...sauces, newSauce]);
  };

  const handleDeleteSauce = (id) => {
    setSauces(sauces.filter(sauce => sauce.id !== id));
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
