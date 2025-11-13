import React from 'react';
import { Rating } from './Rating';

export function HotSauce({ sauce, onRatingChange, onDelete }) {
  return (
    <div className="hot-sauce-card">
      <div className="sauce-header">
        <h3>{sauce.name}</h3>
        <button className="delete-btn" onClick={() => onDelete(sauce.id)} title="Delete">
          ×
        </button>
      </div>
      <p className="brand">{sauce.brand}</p>
      <div className="heat-level">
        <span className="label">Heat Level:</span>
        <span className={`heat-indicator heat-${sauce.heatLevel}`}>
          {'🌶️'.repeat(sauce.heatLevel)}
        </span>
      </div>
      {sauce.description && <p className="description">{sauce.description}</p>}
      <div className="rating-section">
        <span className="label">Your Rating:</span>
        <Rating
          rating={sauce.rating}
          onRatingChange={(newRating) => onRatingChange(sauce.id, newRating)}
        />
      </div>
    </div>
  );
}
