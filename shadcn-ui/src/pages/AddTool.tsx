import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import LocationPicker from '@/components/LocationPicker';

export default function AddTool() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [listingType, setListingType] = useState<'rent' | 'sell'>('rent');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    condition: '',
    powerType: '',
    price: '',
    salePrice: '',
    location: userProfile?.location || '',
    coordinates: null as [number, number] | null,
    imageUrl: '',
  });

  const categories = ['Power Tools', 'Hand Tools', 'Garden Tools', 'Construction', 'Automotive', 'Other'];
  const conditions = ['Like New', 'Excellent', 'Good', 'Fair', 'Poor'];
  const powerTypes = ['Manual', 'Electric', 'Battery', 'Gas', 'Air'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userProfile) return;
    
    if (!formData.location.trim()) {
      toast.error('Please select a location');
      return;
    }
    
    setIsLoading(true);

    try {
      const toolData = {
        owner_id: user.id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        condition: formData.condition,
        power_type: formData.powerType.toLowerCase() as 'manual' | 'electric' | 'battery' | 'gas' | 'air',
        price: listingType === 'rent' ? parseFloat(formData.price) : 0,
        sale_price: listingType === 'sell' ? parseFloat(formData.salePrice) : 0,
        listing_type: listingType,
        location: formData.location,
        image_url: formData.imageUrl || null,
        coordinates: formData.coordinates ? JSON.stringify(formData.coordinates) : null,
        rating: 5.0, // Default rating for new tools
      };

      const { error } = await supabase
        .from('app_a4b0462bab_tools')
        .insert(toolData);

      if (error) {
        console.error('Error creating tool:', error);
        toast.error('Failed to add tool');
        return;
      }

      toast.success(`Tool ${listingType === 'rent' ? 'added for rent' : 'listed for sale'} successfully!`);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating tool:', error);
      toast.error('Failed to add tool');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocationSelect = (location: string, coordinates: [number, number]) => {
    setFormData(prev => ({
      ...prev,
      location,
      coordinates
    }));
  };

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate('/dashboard')} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Add New Tool</h1>
          <p className="text-gray-600">Share your tool with the community or sell it outright</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tool Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={listingType} onValueChange={(value) => setListingType(value as 'rent' | 'sell')} className="mb-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="rent">Rent/Loan</TabsTrigger>
                <TabsTrigger value="sell">Sell</TabsTrigger>
              </TabsList>
              
              <TabsContent value="rent" className="mt-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">Rental Listing</h3>
                  <p className="text-sm text-blue-700">
                    List your tool for others to borrow. Set a daily rental rate and earn money while helping your community.
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="sell" className="mt-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-medium text-green-900 mb-2">Sale Listing</h3>
                  <p className="text-sm text-green-700">
                    Sell your tool outright. Set a sale price and transfer ownership to the buyer.
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Tool Name *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g., DeWalt Circular Saw"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Describe your tool, its condition, and any special instructions..."
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="condition">Condition *</Label>
                  <Select value={formData.condition} onValueChange={(value) => handleChange('condition', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      {conditions.map(condition => (
                        <SelectItem key={condition} value={condition}>{condition}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="powerType">Power Type *</Label>
                  <Select value={formData.powerType} onValueChange={(value) => handleChange('powerType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select power type" />
                    </SelectTrigger>
                    <SelectContent>
                      {powerTypes.map(type => (
                        <SelectItem key={type} value={type}>{type} Powered</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {listingType === 'rent' && (
                  <div className="space-y-2">
                    <Label htmlFor="price">Daily Rental Rate ($) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => handleChange('price', e.target.value)}
                      placeholder="25.00"
                      required
                    />
                  </div>
                )}

                {listingType === 'sell' && (
                  <div className="space-y-2">
                    <Label htmlFor="salePrice">Sale Price ($) *</Label>
                    <Input
                      id="salePrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.salePrice}
                      onChange={(e) => handleChange('salePrice', e.target.value)}
                      placeholder="150.00"
                      required
                    />
                  </div>
                )}
              </div>

              {/* Location Picker with Map */}
              <LocationPicker
                onLocationSelect={handleLocationSelect}
                initialLocation={formData.location}
                initialCoordinates={formData.coordinates}
              />

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL (optional)</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => handleChange('imageUrl', e.target.value)}
                  placeholder="https://example.com/tool-image.jpg"
                />
                <p className="text-sm text-gray-500">
                  Add a photo URL of your tool. If left empty, a placeholder will be used.
                </p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Your Availability</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p><strong>Available Days:</strong> {userProfile.available_days.join(', ')}</p>
                  <p><strong>Preferred Times:</strong> {userProfile.available_times}</p>
                  <p><strong>Contact:</strong> {userProfile.phone}</p>
                </div>
                <p className="text-xs text-blue-600 mt-2">
                  This information will be shared with interested users to coordinate pickup/delivery.
                </p>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <h3 className="font-medium text-yellow-900 mb-2">Transaction Fee Information</h3>
                <p className="text-sm text-yellow-700">
                  ToolShare charges a 10% service fee on each transaction. This fee helps maintain the platform and ensure secure transactions.
                </p>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? 'Adding Tool...' : `List for ${listingType === 'rent' ? 'Rent' : 'Sale'}`}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}