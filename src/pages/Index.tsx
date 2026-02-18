import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CategoryCard } from '@/components/CategoryCard';
import { ServiceCategory } from '@/types/order';
import { 
  ArrowRight, Truck, Clock, Shield, MapPin, Store, 
  Star, CheckCircle, Zap, Users, Package, TrendingUp,
  ChevronRight, Bike, Headphones
} from 'lucide-react';
import blazentraLogo from '@/assets/blazentra-logo.png';

const categories: ServiceCategory[] = [
  'fast-food', 'groceries', 'clothes', 'laundry',
  'delivery', 'events', 'shopping', 'beauty',
  'electronics', 'pharmacy', 'home-garden', 'sports',
];

const stats = [
  { value: '50K+', label: 'Happy Customers', icon: Users },
  { value: '500+', label: 'Local Vendors', icon: Store },
  { value: '30min', label: 'Avg Delivery', icon: Clock },
  { value: '4.8★', label: 'App Rating', icon: Star },
];

const promises = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    desc: 'Orders dispatched in minutes with real-time tracking every step of the way.',
    color: 'from-yellow-400 to-orange-500',
  },
  {
    icon: Shield,
    title: 'Quality Guaranteed',
    desc: 'Every vendor is vetted. Every rider is verified. Your order, protected.',
    color: 'from-blue-400 to-indigo-600',
  },
  {
    icon: MapPin,
    title: 'Live Tracking',
    desc: 'Know exactly where your order is, from pickup to your doorstep.',
    color: 'from-accent to-green-400',
  },
  {
    icon: Headphones,
    title: 'Human Support',
    desc: 'Real people, not bots. We resolve every issue fast, every time.',
    color: 'from-pink-400 to-rose-600',
  },
];

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ─── HERO ─── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Dark layered background */}
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-black/30" />

        {/* Floating blobs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/15 rounded-full blur-[100px]" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[140px]" />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: `linear-gradient(hsl(130 70% 45%) 1px, transparent 1px), linear-gradient(to right, hsl(130 70% 45%) 1px, transparent 1px)`, backgroundSize: '60px 60px' }}
        />

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Logo */}
            <div className="flex items-center justify-center gap-4 mb-8 animate-fade-in">
              <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-2xl glow-green ring-2 ring-accent/30">
                <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
              </div>
              <div className="text-left">
                <p className="text-accent font-bold tracking-[0.3em] text-sm uppercase">BLAZENTRA GROUP LTD</p>
                <p className="text-white/60 text-xs mt-0.5">Kenya's Premium Delivery Platform</p>
              </div>
            </div>

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-accent/15 border border-accent/30 text-accent px-5 py-2 rounded-full text-sm font-semibold mb-8 backdrop-blur-sm animate-fade-in">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse-soft" />
              Now Delivering Across Nairobi & Beyond
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-[1.1] tracking-tight animate-fade-in">
              Your City.<br />
              <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, hsl(130 70% 55%), hsl(145 65% 65%))' }}>
                Delivered.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-white/65 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in">
              One app for food, groceries, fashion, pharmacy, events & more. 
              Local vendors. Verified riders. Transparent pricing.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in">
              <Link to="/marketplace">
                <Button size="lg" className="h-14 px-8 text-base font-bold bg-accent hover:bg-accent/90 text-white shadow-2xl shadow-accent/30 gap-3 w-full sm:w-auto">
                  Shop the Marketplace
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/order">
                <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold border-white/30 text-white hover:bg-white/10 backdrop-blur-sm gap-3 w-full sm:w-auto">
                  Place Custom Order
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in">
              {stats.map(({ value, label, icon: Icon }) => (
                <div key={label} className="bg-white/8 backdrop-blur-md border border-white/10 rounded-2xl p-4 text-center">
                  <Icon className="w-5 h-5 text-accent mx-auto mb-1" />
                  <p className="text-2xl font-extrabold text-white">{value}</p>
                  <p className="text-white/55 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 20C1200 70 900 0 720 30C540 60 240 10 0 50L0 80Z" fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* ─── WHY BLAZENTRA ─── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-accent font-bold tracking-widest text-xs uppercase">Why Choose Us</span>
            <h2 className="text-4xl md:text-5xl font-extrabold mt-2 mb-4">
              Built Different. <span className="text-accent">Delivered Better.</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              We fix what others got wrong — transparent fees, quality riders, human support, and real-time everything.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {promises.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="group relative bg-card border border-border rounded-3xl p-7 hover:border-accent/50 transition-all duration-300 card-elevated overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-extrabold text-lg mb-3">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES ─── */}
      <section className="py-20 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-accent font-bold tracking-widest text-xs uppercase">Explore</span>
              <h2 className="text-4xl font-extrabold mt-1">Shop by Category</h2>
            </div>
            <Link to="/marketplace" className="hidden sm:flex items-center gap-1 text-accent font-semibold text-sm hover:gap-2 transition-all">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link key={category} to={`/marketplace?category=${category}`}>
                <CategoryCard category={category} onClick={() => {}} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-accent font-bold tracking-widest text-xs uppercase">Simple Process</span>
            <h2 className="text-4xl font-extrabold mt-2">Order in 3 Easy Steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', icon: Package, title: 'Browse & Choose', desc: 'Pick from hundreds of local vendors and products across 12 categories.' },
              { step: '02', icon: Truck, title: 'We Pick It Up', desc: 'Our verified riders collect your order fresh from the vendor.' },
              { step: '03', icon: CheckCircle, title: 'Delivered to You', desc: 'Track live as your order arrives at your doorstep, fast.' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center">
                <div className="w-20 h-20 gradient-hero rounded-full flex items-center justify-center mx-auto mb-5 shadow-xl relative">
                  <Icon className="w-9 h-9 text-white" />
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full text-white font-extrabold text-xs flex items-center justify-center shadow-lg">
                    {step}
                  </span>
                </div>
                <h3 className="font-extrabold text-xl mb-2">{title}</h3>
                <p className="text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BAND ─── */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-accent/25 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px]" />

        <div className="container mx-auto px-4 relative text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Ready to Experience<br />
            <span className="text-accent">Kenya's Best Delivery?</span>
          </h2>
          <p className="text-white/70 mb-10 max-w-lg mx-auto text-lg">
            Join thousands of Kenyans who trust BLAZENTRA GROUP for fast, fair, and fresh deliveries.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/marketplace">
              <Button size="lg" className="h-14 px-10 font-bold bg-accent hover:bg-accent/90 text-white shadow-2xl shadow-accent/30 gap-2 w-full sm:w-auto">
                Shop Now <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/track">
              <Button size="lg" variant="outline" className="h-14 px-10 font-bold border-white/30 text-white hover:bg-white/10 backdrop-blur-sm w-full sm:w-auto">
                Track My Order
              </Button>
            </Link>
          </div>

          {/* Join BLAZENTRA */}
          <div className="border-t border-white/15 pt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <p className="text-white/60 text-sm">Want to grow your business?</p>
            <div className="flex gap-3">
              <Link to="/vendor/register">
                <Button size="sm" className="bg-white text-primary hover:bg-white/90 font-bold gap-2">
                  <Store className="w-4 h-4" /> Become a Vendor
                </Button>
              </Link>
              <Link to="/rider/register">
                <Button size="sm" className="bg-accent/80 hover:bg-accent text-white font-bold gap-2">
                  <Bike className="w-4 h-4" /> Become a Rider
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-card border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src={blazentraLogo} alt="BLAZENTRA" className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <p className="font-extrabold text-lg leading-tight">BLAZENTRA GROUP LTD</p>
                <p className="text-accent text-xs font-semibold tracking-widest">NAIROBI, KENYA</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {['Fast Food', 'Groceries', 'Clothes', 'Beauty', 'Electronics', 'Pharmacy'].map(cat => (
                <span key={cat}>{cat}</span>
              ))}
            </div>
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} BLAZENTRA GROUP LTD
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
