import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  TrendingUp, 
  Eye, 
  Calendar, 
  Star, 
  ArrowLeft, 
  Plus,
  BarChart3,
  Target,
  Clock,
  Users,
  Wrench,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase, type Tool } from '@/lib/supabase';
import { toast } from 'sonner';

interface ToolAnalytics {
  tool_id: string;
  views: number;
  bookings: number;
  revenue: number;
  rating: number;
  last_rented: string | null;
}

interface EarningsData {
  total_revenue: number;
  monthly_revenue: number;
  weekly_revenue: number;
  total_transactions: number;
  avg_daily_rate: number;
}

export default function OwnerDashboard() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [myTools, setMyTools] = useState<Tool[]>([]);
  const [analytics, setAnalytics] = useState<ToolAnalytics[]>([]);
  const [earnings, setEarnings] = useState<EarningsData>({
    total_revenue: 0,
    monthly_revenue: 0,
    weekly_revenue: 0,
    total_transactions: 0,
    avg_daily_rate: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadOwnerData();
    }
  }, [user]);

  const loadOwnerData = async () => {
    try {
      setIsLoading(true);
      
      // Load user's tools
      const { data: toolsData, error: toolsError } = await supabase
        .from('app_a4b0462bab_tools')
        .select('*')
        .eq('owner_id', user?.id)
        .order('created_at', { ascending: false });

      if (toolsError) {
        console.error('Error loading tools:', toolsError);
        toast.error('Failed to load your tools');
        return;
      }

      setMyTools(toolsData || []);

      // Generate mock analytics data (in real app, this would come from actual usage data)
      const mockAnalytics = (toolsData || []).map(tool => ({
        tool_id: tool.id,
        views: Math.floor(Math.random() * 100) + 10,
        bookings: Math.floor(Math.random() * 20) + 1,
        revenue: Math.floor(Math.random() * 500) + 50,
        rating: 4 + Math.random(),
        last_rented: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : null
      }));

      setAnalytics(mockAnalytics);

      // Calculate earnings summary
      const totalRevenue = mockAnalytics.reduce((sum, item) => sum + item.revenue, 0);
      const avgDailyRate = toolsData?.length ? toolsData.reduce((sum, tool) => sum + tool.price, 0) / toolsData.length : 0;

      setEarnings({
        total_revenue: totalRevenue,
        monthly_revenue: Math.floor(totalRevenue * 0.7),
        weekly_revenue: Math.floor(totalRevenue * 0.2),
        total_transactions: mockAnalytics.reduce((sum, item) => sum + item.bookings, 0),
        avg_daily_rate: avgDailyRate
      });

    } catch (error) {
      console.error('Error loading owner data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const getToolAnalytics = (toolId: string) => {
    return analytics.find(a => a.tool_id === toolId) || {
      tool_id: toolId,
      views: 0,
      bookings: 0,
      revenue: 0,
      rating: 0,
      last_rented: null
    };
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 80) return 'text-green-600';
    if (performance >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceIcon = (performance: number) => {
    if (performance >= 80) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (performance >= 60) return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  const calculatePerformance = (tool: Tool) => {
    const toolAnalytics = getToolAnalytics(tool.id);
    const viewsScore = Math.min(toolAnalytics.views / 50 * 40, 40);
    const bookingsScore = Math.min(toolAnalytics.bookings / 10 * 30, 30);
    const ratingScore = (toolAnalytics.rating / 5) * 30;
    return Math.round(viewsScore + bookingsScore + ratingScore);
  };

  const topPerformingTools = myTools
    .map(tool => ({
      ...tool,
      performance: calculatePerformance(tool),
      analytics: getToolAnalytics(tool.id)
    }))
    .sort((a, b) => b.performance - a.performance)
    .slice(0, 3);

  const earningsGrowth = earnings.monthly_revenue > earnings.weekly_revenue * 4 ? 
    ((earnings.monthly_revenue - earnings.weekly_revenue * 4) / (earnings.weekly_revenue * 4)) * 100 : 0;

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Owner Dashboard</h1>
                <p className="text-sm text-gray-500">Manage your tools and track performance</p>
              </div>
            </div>
            <Button onClick={() => navigate('/add-tool')}>
              <Plus className="h-4 w-4 mr-2" />
              Add Tool
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <Wrench className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" />
            <p className="text-gray-500">Loading your dashboard...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-lg p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Welcome back, {userProfile.name}!</h2>
              <p className="text-blue-100">
                You have {myTools.length} tools listed and have earned ${earnings.total_revenue.toFixed(2)} total
              </p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${earnings.total_revenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">
                    +{earningsGrowth.toFixed(1)}% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Earnings</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${earnings.monthly_revenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">
                    ${earnings.avg_daily_rate.toFixed(2)} avg daily rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{earnings.total_transactions}</div>
                  <p className="text-xs text-muted-foreground">
                    Across {myTools.length} tools
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics.length ? (analytics.reduce((sum, a) => sum + a.rating, 0) / analytics.length).toFixed(1) : '0.0'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Based on user reviews
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Top Performing Tools */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                  Top Performing Tools
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topPerformingTools.length > 0 ? (
                  <div className="space-y-4">
                    {topPerformingTools.map((tool, index) => (
                      <div key={tool.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-semibold">{tool.title}</h4>
                            <p className="text-sm text-gray-500">{tool.category}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-lg font-semibold">{tool.analytics.views}</div>
                            <div className="text-xs text-gray-500">Views</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">{tool.analytics.bookings}</div>
                            <div className="text-xs text-gray-500">Bookings</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">${tool.analytics.revenue}</div>
                            <div className="text-xs text-gray-500">Revenue</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getPerformanceIcon(tool.performance)}
                            <span className={`font-semibold ${getPerformanceColor(tool.performance)}`}>
                              {tool.performance}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Wrench className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No tools listed yet</p>
                    <Button onClick={() => navigate('/add-tool')}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Tool
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Detailed Tool Analytics */}
            <Tabs defaultValue="analytics" className="w-full">
              <TabsList>
                <TabsTrigger value="analytics">Tool Analytics</TabsTrigger>
                <TabsTrigger value="optimization">Optimization Tips</TabsTrigger>
              </TabsList>
              
              <TabsContent value="analytics" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Individual Tool Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {myTools.length > 0 ? (
                      <div className="space-y-6">
                        {myTools.map(tool => {
                          const toolAnalytics = getToolAnalytics(tool.id);
                          const performance = calculatePerformance(tool);
                          
                          return (
                            <div key={tool.id} className="border rounded-lg p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h4 className="text-lg font-semibold">{tool.title}</h4>
                                  <p className="text-gray-500">{tool.category} • {tool.listing_type === 'rent' ? `$${tool.price}/day` : `$${tool.sale_price}`}</p>
                                </div>
                                <Badge variant={tool.available ? "default" : "secondary"}>
                                  {tool.available ? 'Active' : 'Inactive'}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                <div className="text-center p-3 bg-blue-50 rounded">
                                  <Eye className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                                  <div className="font-semibold">{toolAnalytics.views}</div>
                                  <div className="text-xs text-gray-500">Views</div>
                                </div>
                                <div className="text-center p-3 bg-green-50 rounded">
                                  <Calendar className="h-5 w-5 text-green-600 mx-auto mb-1" />
                                  <div className="font-semibold">{toolAnalytics.bookings}</div>
                                  <div className="text-xs text-gray-500">Bookings</div>
                                </div>
                                <div className="text-center p-3 bg-yellow-50 rounded">
                                  <DollarSign className="h-5 w-5 text-yellow-600 mx-auto mb-1" />
                                  <div className="font-semibold">${toolAnalytics.revenue}</div>
                                  <div className="text-xs text-gray-500">Revenue</div>
                                </div>
                                <div className="text-center p-3 bg-purple-50 rounded">
                                  <Star className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                                  <div className="font-semibold">{toolAnalytics.rating.toFixed(1)}</div>
                                  <div className="text-xs text-gray-500">Rating</div>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm font-medium">Performance Score</span>
                                  <span className={`text-sm font-semibold ${getPerformanceColor(performance)}`}>
                                    {performance}%
                                  </span>
                                </div>
                                <Progress value={performance} className="h-2" />
                              </div>

                              {toolAnalytics.last_rented && (
                                <p className="text-xs text-gray-500 mt-3">
                                  <Clock className="h-3 w-3 inline mr-1" />
                                  Last rented: {new Date(toolAnalytics.last_rented).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-4">No analytics data available</p>
                        <p className="text-sm text-gray-400">Add tools to start tracking performance</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="optimization" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Optimization Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold text-blue-900 mb-2">📸 Add High-Quality Photos</h4>
                        <p className="text-blue-700 text-sm">
                          Tools with clear, well-lit photos get 3x more bookings. Show your tools from multiple angles.
                        </p>
                      </div>

                      <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="font-semibold text-green-900 mb-2">💰 Optimize Your Pricing</h4>
                        <p className="text-green-700 text-sm">
                          Research similar tools in your area. Consider seasonal demand - lawn equipment rents for more in spring/summer.
                        </p>
                      </div>

                      <div className="p-4 bg-yellow-50 rounded-lg">
                        <h4 className="font-semibold text-yellow-900 mb-2">⭐ Encourage Reviews</h4>
                        <p className="text-yellow-700 text-sm">
                          Follow up with renters to request reviews. Tools with 4+ star ratings get booked 2x more often.
                        </p>
                      </div>

                      <div className="p-4 bg-purple-50 rounded-lg">
                        <h4 className="font-semibold text-purple-900 mb-2">📍 Update Your Location</h4>
                        <p className="text-purple-700 text-sm">
                          Make sure your location is accurate. Most users search for tools within 10 miles of their location.
                        </p>
                      </div>

                      <div className="p-4 bg-red-50 rounded-lg">
                        <h4 className="font-semibold text-red-900 mb-2">🔧 Maintain Your Tools</h4>
                        <p className="text-red-700 text-sm">
                          Well-maintained tools get better reviews and can command higher rental rates. Regular cleaning and maintenance pays off.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}