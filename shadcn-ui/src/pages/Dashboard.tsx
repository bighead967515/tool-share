import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ToolCard from '@/components/ToolCard';
import ToolsMap from '@/components/ToolsMap';
import SearchFilters from '@/components/SearchFilters';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, LogOut, User, MessageSquare, Wrench, Map, Grid3X3, Locate, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase, type Tool } from '@/lib/supabase';
import { toast } from 'sonner';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function Dashboard() {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [tools, setTools] = useState<Tool[]>([]);
  const [filteredTools, setFilteredTools] = useState<Tool[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [listingTypeFilter, setListingTypeFilter] = useState<'all' | 'rent' | 'sell'>('all');
  const [powerTypeFilter, setPowerTypeFilter] = useState('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [minRating, setMinRating] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [userLocation, setUserLocation] = useState<[number, number] | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadTools();
    }
  }, [user]);

  useEffect(() => {
    let filtered = tools;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tool => 
        tool.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(tool => tool.category === categoryFilter);
    }

    // Listing type filter
    if (listingTypeFilter !== 'all') {
      filtered = filtered.filter(tool => tool.listing_type === listingTypeFilter);
    }

    // Power type filter
    if (powerTypeFilter !== 'all') {
      filtered = filtered.filter(tool => tool.power_type === powerTypeFilter);
    }

    // Price range filter
    filtered = filtered.filter(tool => {
      const price = tool.listing_type === 'rent' ? tool.price : tool.sale_price;
      return price >= priceRange[0] && (priceRange[1] === 500 ? true : price <= priceRange[1]);
    });

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(tool => tool.rating >= minRating);
    }

    setFilteredTools(filtered);
  }, [tools, searchTerm, categoryFilter, listingTypeFilter, powerTypeFilter, priceRange, minRating]);

  const loadTools = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('app_a4b0462bab_tools')
        .select(`
          *,
          owner_profile:app_a4b0462bab_user_profiles(*)
        `)
        .eq('available', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading tools:', error);
        toast.error('Failed to load tools');
        return;
      }

      setTools(data || []);
    } catch (error) {
      console.error('Error loading tools:', error);
      toast.error('Failed to load tools');
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation([position.coords.latitude, position.coords.longitude]);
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

  const clearAllFilters = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setListingTypeFilter('all');
    setPowerTypeFilter('all');
    setPriceRange([0, 500]);
    setMinRating(0);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  const rentTools = filteredTools.filter(tool => tool.listing_type === 'rent');
  const sellTools = filteredTools.filter(tool => tool.listing_type === 'sell');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Wrench className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-blue-600">ToolShare</h1>
            </div>
            
            <nav className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate('/my-tools')}>
                <User className="h-4 w-4 mr-2" />
                My Tools
              </Button>
              <Button variant="ghost" onClick={() => navigate('/messages')}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Messages
              </Button>
              <Button onClick={() => navigate('/add-tool')}>
                <Plus className="h-4 w-4 mr-2" />
                Add Tool
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <div className="bg-blue-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-2">Welcome back, {userProfile.name}!</h2>
          <p className="text-blue-100">Discover tools to rent or buy, or list your own tools</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block">
            <SearchFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              listingTypeFilter={listingTypeFilter}
              onListingTypeChange={setListingTypeFilter}
              powerTypeFilter={powerTypeFilter}
              onPowerTypeChange={setPowerTypeFilter}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              minRating={minRating}
              onMinRatingChange={setMinRating}
              onClearFilters={clearAllFilters}
              totalResults={filteredTools.length}
            />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Mobile Controls */}
            <div className="flex flex-col sm:flex-row gap-4 lg:hidden">
              <Sheet open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters ({filteredTools.length} results)
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SearchFilters
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    categoryFilter={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                    listingTypeFilter={listingTypeFilter}
                    onListingTypeChange={setListingTypeFilter}
                    powerTypeFilter={powerTypeFilter}
                    onPowerTypeChange={setPowerTypeFilter}
                    priceRange={priceRange}
                    onPriceRangeChange={setPriceRange}
                    minRating={minRating}
                    onMinRatingChange={setMinRating}
                    onClearFilters={clearAllFilters}
                    totalResults={filteredTools.length}
                  />
                </SheetContent>
              </Sheet>
              
              {/* View Mode Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'map' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('map')}
                >
                  <Map className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                  title="Get my location"
                >
                  <Locate className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Desktop View Controls */}
            <div className="hidden lg:flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                {filteredTools.length} Tools Available
              </h3>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4 mr-2" />
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'map' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('map')}
                >
                  <Map className="h-4 w-4 mr-2" />
                  Map
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                  title="Get my location"
                >
                  <Locate className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="text-center py-12">
                <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" />
                <p className="text-gray-500">Loading tools...</p>
              </div>
            ) : (
              <>
                {/* Map View */}
                {viewMode === 'map' && (
                  <ToolsMap 
                    tools={filteredTools} 
                    userLocation={userLocation}
                  />
                )}

                {/* Grid View */}
                {viewMode === 'grid' && (
                  <Tabs value={listingTypeFilter} onValueChange={(value) => setListingTypeFilter(value as 'all' | 'rent' | 'sell')} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-6">
                      <TabsTrigger value="all">All Tools ({filteredTools.length})</TabsTrigger>
                      <TabsTrigger value="rent">For Rent ({rentTools.length})</TabsTrigger>
                      <TabsTrigger value="sell">For Sale ({sellTools.length})</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="all">
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredTools.length > 0 ? (
                          filteredTools.map(tool => (
                            <ToolCard key={tool.id} tool={tool} />
                          ))
                        ) : (
                          <div className="col-span-full text-center py-12">
                            <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No tools found</h3>
                            <p className="text-gray-500 mb-4">
                              {tools.length === 0 
                                ? "Be the first to add a tool to the community!" 
                                : "Try adjusting your search or filters"}
                            </p>
                            <Button onClick={() => navigate('/add-tool')}>
                              <Plus className="h-4 w-4 mr-2" />
                              Add First Tool
                            </Button>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="rent">
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {rentTools.length > 0 ? (
                          rentTools.map(tool => (
                            <ToolCard key={tool.id} tool={tool} />
                          ))
                        ) : (
                          <div className="col-span-full text-center py-12">
                            <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No rental tools found</h3>
                            <p className="text-gray-500 mb-4">Be the first to list a tool for rent!</p>
                            <Button onClick={() => navigate('/add-tool')}>
                              <Plus className="h-4 w-4 mr-2" />
                              Add Rental Tool
                            </Button>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="sell">
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {sellTools.length > 0 ? (
                          sellTools.map(tool => (
                            <ToolCard key={tool.id} tool={tool} />
                          ))
                        ) : (
                          <div className="col-span-full text-center py-12">
                            <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No tools for sale found</h3>
                            <p className="text-gray-500 mb-4">Be the first to list a tool for sale!</p>
                            <Button onClick={() => navigate('/add-tool')}>
                              <Plus className="h-4 w-4 mr-2" />
                              Add Tool for Sale
                            </Button>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}