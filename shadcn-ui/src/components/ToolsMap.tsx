import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Star, DollarSign, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Tool } from '@/lib/supabase';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ToolsMapProps {
  tools: Tool[];
  userLocation?: [number, number];
  className?: string;
}

interface ToolWithCoordinates extends Tool {
  coordinates?: [number, number];
}

export default function ToolsMap({ tools, userLocation, className = '' }: ToolsMapProps) {
  const navigate = useNavigate();
  const [toolsWithCoords, setToolsWithCoords] = useState<ToolWithCoordinates[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const geocodeTools = async () => {
      setIsLoading(true);
      const toolsWithCoordinates: ToolWithCoordinates[] = [];

      for (const tool of tools) {
        try {
          // Try to geocode the location
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(tool.location)}&limit=1`
          );
          const data = await response.json();
          
          if (data.length > 0) {
            toolsWithCoordinates.push({
              ...tool,
              coordinates: [parseFloat(data[0].lat), parseFloat(data[0].lon)]
            });
          } else {
            // If geocoding fails, add without coordinates
            toolsWithCoordinates.push(tool);
          }
        } catch (error) {
          console.error(`Error geocoding ${tool.location}:`, error);
          toolsWithCoordinates.push(tool);
        }
        
        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      setToolsWithCoords(toolsWithCoordinates);
      setIsLoading(false);
    };

    if (tools.length > 0) {
      geocodeTools();
    } else {
      setIsLoading(false);
    }
  }, [tools]);

  const validTools = toolsWithCoords.filter(tool => tool.coordinates);
  const defaultCenter: [number, number] = userLocation || [37.7749, -122.4194]; // San Francisco

  // Calculate map bounds to fit all tools
  const getMapBounds = () => {
    if (validTools.length === 0) return null;
    
    const lats = validTools.map(tool => tool.coordinates![0]);
    const lngs = validTools.map(tool => tool.coordinates![1]);
    
    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)]
    ] as [[number, number], [number, number]];
  };

  const bounds = getMapBounds();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-500">Loading map...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-0">
        <div className="h-96 rounded-lg overflow-hidden">
          <MapContainer
            center={defaultCenter}
            zoom={bounds ? undefined : 10}
            bounds={bounds || undefined}
            style={{ height: '100%', width: '100%' }}
            boundsOptions={{ padding: [20, 20] }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* User location marker */}
            {userLocation && (
              <Marker position={userLocation}>
                <Popup>
                  <div className="text-center">
                    <p className="font-medium">Your Location</p>
                  </div>
                </Popup>
              </Marker>
            )}
            
            {/* Tool markers */}
            {validTools.map(tool => (
              <Marker key={tool.id} position={tool.coordinates!}>
                <Popup maxWidth={300}>
                  <div className="space-y-3 p-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-sm">{tool.title}</h3>
                      <Badge variant={tool.listing_type === 'sell' ? "destructive" : "default"} className="text-xs">
                        {tool.listing_type === 'sell' ? 'For Sale' : 'For Rent'}
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2">{tool.description}</p>
                    
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{tool.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{tool.rating}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 font-semibold">
                        {tool.listing_type === 'sell' ? (
                          <>
                            <ShoppingCart className="h-4 w-4 text-green-600" />
                            <span className="text-green-600">${tool.sale_price}</span>
                          </>
                        ) : (
                          <>
                            <DollarSign className="h-4 w-4 text-blue-600" />
                            <span className="text-blue-600">${tool.price}/day</span>
                          </>
                        )}
                      </div>
                      
                      <Button
                        size="sm"
                        onClick={() => navigate(`/tool/${tool.id}`)}
                        className="h-7 px-3 text-xs"
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        
        {validTools.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No tools with valid locations found</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}