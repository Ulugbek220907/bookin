'use client';

import { useState } from 'react';

export function FilterSidebar() {
  const [filters, setFilters] = useState({
    category: [] as string[],
    priceRange: [] as string[],
    rating: 0,
    cuisineType: [] as string[],
  });

  const categories = ['Restaurant', 'Cafe', 'Bar', 'Bakery', 'Fast Food'];
  const priceRanges = ['$', '$$', '$$$', '$$$$'];
  const cuisineTypes = ['Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian', 'American'];

  return (
    <div className="p-6">
      <h2 className="text-lg font-bold mb-4">Filters</h2>

      {/* Category Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Category</h3>
        {categories.map((cat) => (
          <label key={cat} className="flex items-center gap-2 mb-2">
            <input type="checkbox" className="rounded" />
            <span className="text-sm">{cat}</span>
          </label>
        ))}
      </div>

      {/* Price Range Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Price Range</h3>
        {priceRanges.map((price) => (
          <label key={price} className="flex items-center gap-2 mb-2">
            <input type="checkbox" className="rounded" />
            <span className="text-sm">{price}</span>
          </label>
        ))}
      </div>

      {/* Cuisine Type Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Cuisine Type</h3>
        {cuisineTypes.map((cuisine) => (
          <label key={cuisine} className="flex items-center gap-2 mb-2">
            <input type="checkbox" className="rounded" />
            <span className="text-sm">{cuisine}</span>
          </label>
        ))}
      </div>

      {/* Rating Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Minimum Rating</h3>
        <select className="w-full border rounded-lg p-2">
          <option value="0">Any</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
      </div>

      <button className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
        Apply Filters
      </button>
    </div>
  );
}
