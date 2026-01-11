import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CategoryCard } from '@/components/CategoryCard';
import { ServiceCategory } from '@/types/order';
import { ArrowRight, Truck, Clock, Shield, MapPin, Store } from 'lucide-react';
import blazentraLogo from '@/assets/blazentra-logo.png';

const categories: ServiceCategory[] = [
  'fast-food',
  'groceries',
  'clothes',
  'laundry',
  'delivery',
  'events',
  'shopping',
  'beauty',
  'electronics',
  'pharmacy',
  'home-garden',
  'sports',
];

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Background Gradient */}
        <div className="absolute inset-0 gradient-hero opacity-[0.03]" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-accent/15 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            {/* Logo */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl overflow-hidden shadow-lg glow-green animate-fade-in">
              <img src={blazentraLogo} alt="BLAZENTRA GROUP" className="w-full h-full object-cover" />
            </div>

            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-6 animate-fade-in">
              <Truck className="w-4 h-4" />
              Fast & Reliable Delivery
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight animate-fade-in">
              Everything You Need,{' '}
              <span className="text-transparent bg-clip-text gradient-accent">
                Delivered Fast
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
              From delicious fast food to groceries, clothes, laundry, and event planning — 
              BLAZENTRA GROUP brings it all to your doorstep.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
              <Link to="/order">
                <Button variant="accent" size="lg" className="w-full sm:w-auto">
                  Place Order
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/track">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Track Order
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Choose from our wide range of services designed to make your life easier
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {categories.map((category) => (
              <Link key={category} to={`/order?category=${category}`}>
                <CategoryCard category={category} onClick={() => {}} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center p-6 rounded-2xl bg-card shadow-elevated card-elevated">
              <div className="w-14 h-14 gradient-hero rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">Fast Delivery</h3>
              <p className="text-muted-foreground text-sm">
                Get your orders delivered quickly and efficiently across Nairobi
              </p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-card shadow-elevated card-elevated">
              <div className="w-14 h-14 gradient-accent rounded-2xl flex items-center justify-center mx-auto mb-4 glow-green">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">Real-Time Tracking</h3>
              <p className="text-muted-foreground text-sm">
                Track your order status from placement to delivery
              </p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-card shadow-elevated card-elevated">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">Secure & Reliable</h3>
              <p className="text-muted-foreground text-sm">
                Your orders are handled with care and delivered safely
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        {/* Green glow accent */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent/30 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Order?
          </h2>
          <p className="text-white/80 mb-8 max-w-xl mx-auto">
            Experience the convenience of door-to-door shopping and delivery with BLAZENTRA GROUP
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/order">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 shadow-elevated-lg font-bold w-full sm:w-auto"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/marketplace">
              <Button 
                size="lg" 
                variant="outline"
                className="border-white text-white hover:bg-white/10 font-bold w-full sm:w-auto"
              >
                Browse Marketplace
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
          
          {/* Become a Vendor/Rider - More Prominent */}
          <div className="mt-8 pt-6 border-t border-white/20">
            <p className="text-white/70 mb-4">Want to join BLAZENTRA?</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/vendor/register">
                <Button 
                  size="lg" 
                  className="bg-accent hover:bg-accent/90 text-white font-bold shadow-lg w-full sm:w-auto"
                >
                  <Store className="w-5 h-5 mr-2" />
                  Become a Vendor
                </Button>
              </Link>
              <Link to="/rider/register">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold shadow-lg w-full sm:w-auto"
                >
                  🏍️ Become a Rider
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border bg-card">
        <div className="container mx-auto px-4 text-center">
          <img src={blazentraLogo} alt="BLAZENTRA" className="w-12 h-12 mx-auto mb-3 rounded-lg" />
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} BLAZENTRA GROUP. All rights reserved.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Fast Foods • Clothes • Groceries • Laundry • Delivery • Events
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
