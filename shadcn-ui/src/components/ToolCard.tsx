import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, DollarSign, Phone, Calendar, Clock, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Tool } from '@/lib/supabase';

interface ToolCardProps {
  tool: Tool;
}

export default function ToolCard({ tool }: ToolCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="aspect-video bg-gray-200 rounded-md mb-3 flex items-center justify-center">
          <img 
            src={tool.image_url || `https://via.placeholder.com/300x200?text=${encodeURIComponent(tool.title)}`} 
            alt={tool.title}
            className="w-full h-full object-cover rounded-md"
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Tool+Image';
            }}
          />
        </div>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{tool.title}</CardTitle>
          <div className="flex gap-2">
            <Badge variant={tool.listing_type === 'sell' ? "destructive" : "default"}>
              {tool.listing_type === 'sell' ? 'For Sale' : 'For Rent'}
            </Badge>
            <Badge variant={tool.available ? "default" : "secondary"}>
              {tool.available ? 'Available' : 'Unavailable'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pb-3">
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{tool.description}</p>
        
        {tool.condition && (
          <div className="mb-2">
            <Badge variant="outline" className="text-xs">
              Condition: {tool.condition}
            </Badge>
          </div>
        )}
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{tool.location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{tool.rating}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1 text-lg font-semibold mb-2">
          {tool.listing_type === 'sell' ? (
            <div className="flex items-center gap-1 text-green-600">
              <ShoppingCart className="h-5 w-5" />
              <span>${tool.sale_price}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-blue-600">
              <DollarSign className="h-5 w-5" />
              <span>${tool.price}/day</span>
            </div>
          )}
        </div>
        
        <Badge variant="outline" className="mb-3">
          {tool.category}
        </Badge>

        {/* Owner availability info */}
        {tool.owner_profile && (
          <div className="text-xs text-gray-500 space-y-1 border-t pt-2">
            <div className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              <span>{tool.owner_profile.phone}</span>
            </div>
            {tool.owner_profile.available_days && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{tool.owner_profile.available_days.slice(0, 3).join(', ')}{tool.owner_profile.available_days.length > 3 ? '...' : ''}</span>
              </div>
            )}
            {tool.owner_profile.available_times && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{tool.owner_profile.available_times}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
      
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={() => navigate(`/tool/${tool.id}`)}
          disabled={!tool.available}
          variant={tool.listing_type === 'sell' ? "default" : "outline"}
        >
          {tool.available ? (
            tool.listing_type === 'sell' ? 'Buy Now' : 'Rent Tool'
          ) : 'Not Available'}
        </Button>
      </CardFooter>
    </Card>
  );
}