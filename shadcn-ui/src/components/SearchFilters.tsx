import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Filter, X, Star } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface SearchFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  listingTypeFilter: 'all' | 'rent' | 'sell';
  onListingTypeChange: (value: 'all' | 'rent' | 'sell') => void;
  powerTypeFilter: string;
  onPowerTypeChange: (value: string) => void;
  priceRange: [number, number];
  onPriceRangeChange: (value: [number, number]) => void;
  minRating: number;
  onMinRatingChange: (value: number) => void;
  onClearFilters: () => void;
  totalResults: number;
}

const categories = ['Power Tools', 'Hand Tools', 'Garden Tools', 'Construction', 'Automotive', 'Other'];
const powerTypes = ['Manual', 'Electric', 'Battery', 'Gas', 'Air'];

export default function SearchFilters({
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  listingTypeFilter,
  onListingTypeChange,
  powerTypeFilter,
  onPowerTypeChange,
  priceRange,
  onPriceRangeChange,
  minRating,
  onMinRatingChange,
  onClearFilters,
  totalResults
}: SearchFiltersProps) {
  const hasActiveFilters = 
    categoryFilter !== 'all' || 
    listingTypeFilter !== 'all' || 
    powerTypeFilter !== 'all' || 
    priceRange[0] > 0 || 
    priceRange[1] < 500 || 
    minRating > 0;

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filters
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              <X className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>
        <p className="text-sm text-gray-500">{totalResults} tools found</p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Search Bar */}
        <div className="space-y-2">
          <Label>Search Tools</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, description, or location..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Separator />

        {/* Category Filter */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={categoryFilter} onValueChange={onCategoryChange}>
            <SelectTrigger>
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Listing Type Filter */}
        <div className="space-y-2">
          <Label>Listing Type</Label>
          <Select value={listingTypeFilter} onValueChange={onListingTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="rent">For Rent</SelectItem>
              <SelectItem value="sell">For Sale</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Power Type Filter */}
        <div className="space-y-2">
          <Label>Power Type</Label>
          <Select value={powerTypeFilter} onValueChange={onPowerTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="All Power Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Power Types</SelectItem>
              {powerTypes.map(type => (
                <SelectItem key={type} value={type.toLowerCase()}>{type} Powered</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        {/* Price Range Filter */}
        <div className="space-y-3">
          <Label>Price Range (Daily Rate / Sale Price)</Label>
          <div className="px-3">
            <Slider
              value={priceRange}
              onValueChange={onPriceRangeChange}
              max={500}
              min={0}
              step={5}
              className="w-full"
            />
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}{priceRange[1] === 500 ? '+' : ''}</span>
          </div>
        </div>

        {/* Rating Filter */}
        <div className="space-y-3">
          <Label>Minimum Rating</Label>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4, 5].map(rating => (
              <Button
                key={rating}
                variant={minRating === rating ? "default" : "outline"}
                size="sm"
                onClick={() => onMinRatingChange(rating)}
                className="flex items-center gap-1"
              >
                <Star className={`h-3 w-3 ${rating > 0 ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                {rating === 0 ? 'Any' : `${rating}+`}
              </Button>
            ))}
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="space-y-2">
            <Label>Active Filters</Label>
            <div className="flex flex-wrap gap-2">
              {categoryFilter !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {categoryFilter}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => onCategoryChange('all')}
                  />
                </Badge>
              )}
              {listingTypeFilter !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {listingTypeFilter === 'rent' ? 'For Rent' : 'For Sale'}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => onListingTypeChange('all')}
                  />
                </Badge>
              )}
              {powerTypeFilter !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {powerTypeFilter.charAt(0).toUpperCase() + powerTypeFilter.slice(1)} Powered
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => onPowerTypeChange('all')}
                  />
                </Badge>
              )}
              {(priceRange[0] > 0 || priceRange[1] < 500) && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  ${priceRange[0]} - ${priceRange[1]}{priceRange[1] === 500 ? '+' : ''}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => onPriceRangeChange([0, 500])}
                  />
                </Badge>
              )}
              {minRating > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  {minRating}+ Rating
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => onMinRatingChange(0)}
                  />
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}