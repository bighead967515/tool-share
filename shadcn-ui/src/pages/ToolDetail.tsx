import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowLeft, MapPin, Star, Phone, Calendar as CalendarIcon, Clock, ShoppingCart, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { supabase, type Tool } from '@/lib/supabase';
import { createCheckoutSession } from '@/lib/stripe';
import { toast } from 'sonner';

export default function ToolDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [tool, setTool] = useState<Tool | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [rentalDays, setRentalDays] = useState(1);

  useEffect(() => {
    if (id) {
      loadTool();
    }
  }, [id]);

  useEffect(() => {
    if (startDate && endDate) {
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      setRentalDays(Math.max(1, days));
    }
  }, [startDate, endDate]);

  const loadTool = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('app_a4b0462bab_tools')
        .select(`
          *,
          owner_profile:app_a4b0462bab_user_profiles(*)
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error loading tool:', error);
        toast.error('Tool not found');
        navigate('/dashboard');
        return;
      }

      setTool(data);
    } catch (error) {
      console.error('Error loading tool:', error);
      toast.error('Failed to load tool');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRent = async () => {
    if (!user || !tool || !startDate || !endDate) return;

    if (startDate >= endDate) {
      toast.error('End date must be after start date');
      return;
    }

    try {
      setIsProcessing(true);
      const session = await supabase.auth.getSession();
      
      if (!session.data.session?.access_token) {
        toast.error('Please log in to continue');
        return;
      }

      const checkoutUrl = await createCheckoutSession({
        toolId: tool.id,
        transactionType: 'rent',
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
      }, session.data.session.access_token);

      // Redirect to Stripe checkout
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Failed to start rental process');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurchase = async () => {
    if (!user || !tool) return;

    try {
      setIsProcessing(true);
      const session = await supabase.auth.getSession();
      
      if (!session.data.session?.access_token) {
        toast.error('Please log in to continue');
        return;
      }

      const checkoutUrl = await createCheckoutSession({
        toolId: tool.id,
        transactionType: 'purchase',
      }, session.data.session.access_token);

      // Redirect to Stripe checkout
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Failed to start purchase process');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading tool details...</p>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Tool not found</p>
      </div>
    );
  }

  const isOwner = user?.id === tool.owner_id;
  const rentalTotal = tool.price * rentalDays;
  const rentalServiceFee = Math.round(rentalTotal * 0.1 * 100) / 100;
  const rentalGrandTotal = rentalTotal + rentalServiceFee;

  const saleServiceFee = Math.round(tool.sale_price * 0.1 * 100) / 100;
  const saleGrandTotal = tool.sale_price + saleServiceFee;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={() => navigate('/dashboard')} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tool Image and Details */}
          <div className="space-y-6">
            <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
              <img 
                src={tool.image_url || `https://via.placeholder.com/500x500?text=${encodeURIComponent(tool.title)}`} 
                alt={tool.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/500x500?text=Tool+Image';
                }}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Tool Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Description</Label>
                  <p className="mt-1">{tool.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Category</Label>
                    <p className="mt-1">{tool.category}</p>
                  </div>
                  {tool.condition && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Condition</Label>
                      <p className="mt-1">{tool.condition}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{tool.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{tool.rating}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Owner Information */}
            {tool.owner_profile && (
              <Card>
                <CardHeader>
                  <CardTitle>Owner Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Name</Label>
                    <p className="mt-1">{tool.owner_profile.name}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Contact</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span>{tool.owner_profile.phone}</span>
                    </div>
                  </div>

                  {tool.owner_profile.available_days && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Available Days</Label>
                      <div className="flex items-center gap-1 mt-1">
                        <CalendarIcon className="h-4 w-4 text-gray-500" />
                        <span>{tool.owner_profile.available_days.join(', ')}</span>
                      </div>
                    </div>
                  )}

                  {tool.owner_profile.available_times && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Preferred Times</Label>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>{tool.owner_profile.available_times}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking/Purchase Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-2xl">{tool.title}</CardTitle>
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
              
              <CardContent className="space-y-6">
                {isOwner ? (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-blue-800 font-medium">This is your tool listing</p>
                    <p className="text-blue-600 text-sm">You cannot rent or purchase your own tools</p>
                  </div>
                ) : !tool.available ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-800 font-medium">Tool Not Available</p>
                    <p className="text-gray-600 text-sm">This tool is currently unavailable for rent or purchase</p>
                  </div>
                ) : (
                  <>
                    {/* Rental Section */}
                    {tool.listing_type === 'rent' && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-blue-600" />
                          <span className="text-2xl font-bold text-blue-600">${tool.price}/day</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Start Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !startDate && "text-muted-foreground"
                                  )}
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {startDate ? format(startDate, "PPP") : "Pick a date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <Calendar
                                  mode="single"
                                  selected={startDate}
                                  onSelect={setStartDate}
                                  disabled={(date) => date < new Date()}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>

                          <div>
                            <Label>End Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !endDate && "text-muted-foreground"
                                  )}
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {endDate ? format(endDate, "PPP") : "Pick a date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <Calendar
                                  mode="single"
                                  selected={endDate}
                                  onSelect={setEndDate}
                                  disabled={(date) => date <= (startDate || new Date())}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>

                        {startDate && endDate && (
                          <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between">
                              <span>Rental ({rentalDays} days)</span>
                              <span>${rentalTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-600">
                              <span>Service Fee (10%)</span>
                              <span>${rentalServiceFee.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-semibold">
                              <span>Total</span>
                              <span>${rentalGrandTotal.toFixed(2)}</span>
                            </div>
                          </div>
                        )}

                        <Button 
                          className="w-full" 
                          onClick={handleRent}
                          disabled={!startDate || !endDate || isProcessing}
                        >
                          {isProcessing ? 'Processing...' : 'Rent Tool'}
                        </Button>
                      </div>
                    )}

                    {/* Purchase Section */}
                    {tool.listing_type === 'sell' && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <ShoppingCart className="h-5 w-5 text-green-600" />
                          <span className="text-2xl font-bold text-green-600">${tool.sale_price}</span>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg space-y-2">
                          <div className="flex justify-between">
                            <span>Purchase Price</span>
                            <span>${tool.sale_price.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Service Fee (10%)</span>
                            <span>${saleServiceFee.toFixed(2)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-semibold">
                            <span>Total</span>
                            <span>${saleGrandTotal.toFixed(2)}</span>
                          </div>
                        </div>

                        <Button 
                          className="w-full bg-green-600 hover:bg-green-700" 
                          onClick={handlePurchase}
                          disabled={isProcessing}
                        >
                          {isProcessing ? 'Processing...' : 'Buy Now'}
                        </Button>
                      </div>
                    )}

                    <div className="text-xs text-gray-500 text-center">
                      Secure payment powered by Stripe
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}