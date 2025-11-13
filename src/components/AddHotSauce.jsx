import React, { useState } from 'react';
import { Rating } from './Rating';

export function AddHotSauce({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    heatLevel: 3,
    description: '',
    rating: 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim() && formData.brand.trim()) {
      onAdd({
        ...formData,
        id: Date.now().toString()
      });
      setFormData({
        name: '',
        brand: '',
        heatLevel: 3,
        description: '',
        rating: 0
      });
      setIsOpen(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!isOpen) {
    return (
      <button className="add-btn" onClick={() => setIsOpen(true)}>
        + Add New Hot Sauce
      </button>
    );
  }

  return (
    <div className="add-sauce-form">
      <h3>Add New Hot Sauce</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Sriracha"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="brand">Brand *</label>
          <input
            id="brand"
            name="brand"
            type="text"
            value={formData.brand}
            onChange={handleChange}
            placeholder="e.g., Huy Fong Foods"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="heatLevel">Heat Level (1-5)</label>
          <input
            id="heatLevel"
            name="heatLevel"
            type="number"
            min="1"
            max="5"
            value={formData.heatLevel}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Notes about flavor, ingredients, etc."
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Initial Rating</label>
          <Rating
            rating={formData.rating}
            onRatingChange={(rating) => setFormData(prev => ({ ...prev, rating }))}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn">Add Sauce</button>
          <button type="button" className="cancel-btn" onClick={() => setIsOpen(false)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
