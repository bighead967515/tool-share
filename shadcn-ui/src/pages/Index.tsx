import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wrench, DollarSign, MapPin, Shield, Star, TrendingUp, Users, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <DollarSign className="h-8 w-8 text-green-600" />,
      title: "Turn Tools into Income",
      description: "List your unused tools and start earning money from equipment sitting idle in your garage."
    },
    {
      icon: <MapPin className="h-8 w-8 text-blue-600" />,
      title: "Local Community",
      description: "Connect with neighbors who need tools. Help your community while earning extra cash."
    },
    {
      icon: <Shield className="h-8 w-8 text-purple-600" />,
      title: "Secure Transactions",
      description: "Safe payments through Stripe. Get paid instantly when someone rents or buys your tools."
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-600" />,
      title: "Build Your Reputation",
      description: "Earn ratings and reviews. Become a trusted tool provider in your neighborhood."
    }
  ];

  const stats = [
    { number: "500+", label: "Tools Listed", icon: <Wrench className="h-5 w-5" /> },
    { number: "$2.5K", label: "Avg Monthly Earnings", icon: <DollarSign className="h-5 w-5" /> },
    { number: "1,200+", label: "Happy Users", icon: <Users className="h-5 w-5" /> },
    { number: "4.9★", label: "Platform Rating", icon: <Star className="h-5 w-5" /> }
  ];

  const testimonials = [
    {
      name: "Mike Johnson",
      role: "Tool Owner",
      content: "I've made over $800 this month renting out my power tools. They were just collecting dust before!",
      rating: 5,
      earnings: "$800/month"
    },
    {
      name: "Sarah Chen",
      role: "DIY Enthusiast", 
      content: "Perfect for weekend projects. Why buy expensive tools when I can rent them locally?",
      rating: 5,
      savings: "Saved $300"
    },
    {
      name: "David Rodriguez",
      role: "Contractor",
      content: "Great way to find specialized tools quickly. The map feature makes pickup so convenient.",
      rating: 5,
      projects: "15+ projects"
    }
  ];

  const pricingExamples = [
    { tool: "Circular Saw", dailyRate: "$25", monthlyPotential: "$375" },
    { tool: "Pressure Washer", dailyRate: "$35", monthlyPotential: "$525" },
    { tool: "Table Saw", dailyRate: "$45", monthlyPotential: "$675" },
    { tool: "Nail Gun", dailyRate: "$20", monthlyPotential: "$300" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Wrench className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                ToolShare
              </h1>
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate('/auth')}>
                Sign In
              </Button>
              <Button onClick={() => navigate('/auth')} className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-blue-100 to-green-100 text-blue-800 border-blue-200">
              🚀 Turn Your Garage Into a Goldmine
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent leading-tight">
              Have Tools Sitting Unused?
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Turn your idle equipment into a <span className="font-semibold text-green-600">revenue stream</span>. 
              List your tools on ToolShare and start earning money from items that would otherwise collect dust.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                onClick={() => navigate('/auth')}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-lg px-8 py-4 h-auto"
              >
                <DollarSign className="h-5 w-5 mr-2" />
                Start Earning Today
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/auth')}
                className="text-lg px-8 py-4 h-auto border-2"
              >
                <Wrench className="h-5 w-5 mr-2" />
                Browse Tools
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <Card key={index} className="border-0 shadow-lg bg-white/60 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="flex items-center justify-center mb-2 text-blue-600">
                      {stat.icon}
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{stat.number}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Earnings Potential Section */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Your Earning Potential</h2>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              See how much you could earn by renting out common tools from your workshop
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pricingExamples.map((example, index) => (
              <Card key={index} className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{example.tool}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-green-100">Daily Rate:</span>
                      <span className="font-semibold">{example.dailyRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-100">Monthly Potential:</span>
                      <span className="font-bold text-yellow-300">{example.monthlyPotential}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 max-w-2xl mx-auto">
              <TrendingUp className="h-12 w-12 text-yellow-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">Average Tool Owner Earns $400-800/Month</h3>
              <p className="text-green-100">
                Based on owners with 3-5 tools listed. Start with just one tool and grow your inventory!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Why Choose ToolShare?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The easiest way to monetize your unused tools and help your community
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    {feature.icon}
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Start Earning in 3 Simple Steps</h2>
            <p className="text-xl text-gray-600">It takes less than 5 minutes to list your first tool</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">List Your Tools</h3>
              <p className="text-gray-600">
                Take a photo, add a description, and set your price. Our smart pricing suggestions help you earn more.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-green-600 to-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Get Bookings</h3>
              <p className="text-gray-600">
                Neighbors discover your tools through our map-based search. You approve requests and coordinate pickup.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-600 to-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Get Paid</h3>
              <p className="text-gray-600">
                Secure payments through Stripe. Money hits your account instantly when tools are rented or sold.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">What Our Users Say</h2>
            <p className="text-xl text-gray-600">Real stories from real tool owners and renters</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-xl bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{testimonial.name}</h4>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                    <div className="flex">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                  {testimonial.earnings && (
                    <Badge className="bg-green-100 text-green-800">
                      <DollarSign className="h-3 w-3 mr-1" />
                      {testimonial.earnings}
                    </Badge>
                  )}
                  {testimonial.savings && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      {testimonial.savings}
                    </Badge>
                  )}
                  {testimonial.projects && (
                    <Badge className="bg-purple-100 text-purple-800">
                      <Wrench className="h-3 w-3 mr-1" />
                      {testimonial.projects}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <Clock className="h-16 w-16 mx-auto mb-6 text-yellow-300" />
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Stop Letting Your Tools Collect Dust
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of tool owners who are already earning extra income. 
            Your unused drill could pay for your next vacation!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate('/auth')}
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 h-auto font-semibold"
            >
              <DollarSign className="h-5 w-5 mr-2" />
              Start Earning Now - It's Free!
            </Button>
          </div>

          <p className="text-sm text-blue-200 mt-6">
            No listing fees • Get paid instantly • 24/7 support
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Wrench className="h-8 w-8 text-blue-400" />
              <h3 className="text-2xl font-bold">ToolShare</h3>
            </div>
            <p className="text-gray-400 mb-6">
              Connecting communities through shared tools and resources
            </p>
            <div className="flex justify-center gap-8 text-sm text-gray-400">
              <span>© 2024 ToolShare</span>
              <span>•</span>
              <span>Privacy Policy</span>
              <span>•</span>
              <span>Terms of Service</span>
              <span>•</span>
              <span>Support</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}