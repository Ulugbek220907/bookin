'use client';

import { Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { useState } from 'react';

interface Restaurant {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
  rating: number;
}

export function MapView() {
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [restaurants] = useState<Restaurant[]>([
    {
      id: '1',
      name: 'Bella Italia',
      latitude: 40.7128,
      longitude: -74.006,
      category: 'Italian',
      rating: 4.5,
    },
    // Add more sample restaurants
  ]);

  const center = { lat: 40.7128, lng: -74.006 };

  return (
    <div className="w-full h-full">
      <Map
        defaultZoom={13}
        defaultCenter={center}
        mapId={process.env.NEXT_PUBLIC_GOOGLE_MAP_ID}
        gestureHandling="greedy"
        disableDefaultUI={false}
      >
        {restaurants.map((restaurant) => (
          <AdvancedMarker
            key={restaurant.id}
            position={{
              lat: restaurant.latitude,
              lng: restaurant.longitude,
            }}
            onClick={() => setSelectedRestaurant(restaurant.id)}
          >
            <Pin
              background={selectedRestaurant === restaurant.id ? '#3b82f6' : '#ef4444'}
              borderColor={selectedRestaurant === restaurant.id ? '#1e40af' : '#b91c1c'}
              glyphColor="#ffffff"
            />
          </AdvancedMarker>
        ))}
      </Map>

      {/* Restaurant Info Card */}
      {selectedRestaurant && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white p-4 rounded-lg shadow-lg max-w-md">
          <h3 className="font-bold text-lg">Restaurant Name</h3>
          <p className="text-sm text-gray-600">Italian • $$ • 4.5 ⭐</p>
          <button className="mt-2 w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
            View Details
          </button>
        </div>
      )}
    </div>
  );
}
