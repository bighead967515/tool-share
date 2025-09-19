import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Locate } from 'lucide-react';
import { toast } from 'sonner';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LocationPickerProps {
  onLocationSelect: (location: string, coordinates: [number, number]) => void;
  initialLocation?: string;
  initialCoordinates?: [number, number];
}

interface LocationMarkerProps {
  position: [number, number] | null;
  onPositionChange: (position: [number, number]) => void;
}

const LocationMarker: React.FC<LocationMarkerProps> = ({ position, onPositionChange }) => {
  useMapEvents({
    click(e) {
      onPositionChange([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position === null ? null : (
    <Marker position={position}>
      <Popup>Selected location</Popup>
    </Marker>
  );
};

export default function LocationPicker({ onLocationSelect, initialLocation = '', initialCoordinates }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(initialCoordinates || null);
  const [address, setAddress] = useState(initialLocation);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        setPosition(coords);
        
        // Reverse geocoding to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords[0]}&lon=${coords[1]}`
          );
          const data = await response.json();
          const locationString = data.display_name || `${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}`;
          setAddress(locationString);
          onLocationSelect(locationString, coords);
        } catch (error) {
          console.error('Error getting address:', error);
          const locationString = `${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}`;
          setAddress(locationString);
          onLocationSelect(locationString, coords);
        }
        
        setIsGettingLocation(false);
        toast.success('Location detected successfully');
      },
      (error) => {
        setIsGettingLocation(false);
        toast.error('Unable to get your location');
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const searchLocation = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&limit=1`
      );
      const data = await response.json();
      
      if (data.length > 0) {
        const coords: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setPosition(coords);
        setAddress(data[0].display_name);
        onLocationSelect(data[0].display_name, coords);
        toast.success('Location found');
      } else {
        toast.error('Location not found');
      }
    } catch (error) {
      console.error('Error searching location:', error);
      toast.error('Error searching location');
    }
  };

  const handlePositionChange = async (newPosition: [number, number]) => {
    setPosition(newPosition);
    
    // Reverse geocoding
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newPosition[0]}&lon=${newPosition[1]}`
      );
      const data = await response.json();
      const locationString = data.display_name || `${newPosition[0].toFixed(4)}, ${newPosition[1].toFixed(4)}`;
      setAddress(locationString);
      onLocationSelect(locationString, newPosition);
    } catch (error) {
      console.error('Error getting address:', error);
      const locationString = `${newPosition[0].toFixed(4)}, ${newPosition[1].toFixed(4)}`;
      setAddress(locationString);
      onLocationSelect(locationString, newPosition);
    }
  };

  const defaultCenter: [number, number] = [37.7749, -122.4194]; // San Francisco

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Location</Label>
        <div className="flex gap-2">
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter address or city"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                searchLocation(address);
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => searchLocation(address)}
            className="shrink-0"
          >
            <MapPin className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={getCurrentLocation}
            disabled={isGettingLocation}
            className="shrink-0"
          >
            <Locate className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="h-64 rounded-lg overflow-hidden border">
        <MapContainer
          center={position || defaultCenter}
          zoom={position ? 15 : 10}
          style={{ height: '100%', width: '100%' }}
          key={position ? `${position[0]}-${position[1]}` : 'default'}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} onPositionChange={handlePositionChange} />
        </MapContainer>
      </div>

      <p className="text-sm text-gray-500">
        Click on the map to select a location, use the locate button to get your current position, or search for an address.
      </p>
    </div>
  );
}