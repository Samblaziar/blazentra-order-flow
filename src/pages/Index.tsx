import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CategoryCard } from '@/components/CategoryCard';
import { ServiceCategory } from '@/types/order';
import {
  ArrowRight, Truck, Clock, Shield, MapPin, Store,
  Star, CheckCircle, Zap, Users, Package, TrendingUp,
  ChevronRight, Bike, Headphones, Eye, DollarSign,
  ThermometerSun, BadgeCheck, Heart, Sparkles
} from 'lucide-react';
import blazentraLogo from '@/assets/blazentra-logo.png';

const categories: ServiceCategory[] = [
  'fast-food', 'groceries', 'clothes', 'laundry',
  'delivery', 'events', 'shopping', 'beauty',
  'electronics', 'pharmacy', 'home-garden', 'sports',
];

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-black/25" />

        {/* Decorative orbs */}
        <div className="absolute top-[-5%] right-[-5%] w-[650px] h-[650px] bg-accent/20 rounded-full blur-[140px] animate-float" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-gold/10 rounded-full blur-[120px] animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-accent/[0.03] rounded-full blur-[150px]" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(hsl(145 72% 42%) 1px, transparent 1px), linear-gradient(to right, hsl(145 72% 42%) 1px, transparent 1px)`,
            backgroundSize: '70px 70px',
          }}
        />

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Logo row */}
            <div className="flex items-center justify-center gap-4 mb-10 animate-slide-up">
              <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-2xl glow-green ring-2 ring-accent/30">
                <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
              </div>
              <div className="text-left">
                <p className="text-accent font-extrabold tracking-[0.35em] text-sm uppercase">BLAZENTRA GROUP</p>
                <p className="text-white/50 text-xs mt-0.5 tracking-wide">Kenya's Premium Delivery Ecosystem</p>
              </div>
            </div>

            {/* Live badge */}
            <div className="inline-flex items-center gap-2.5 bg-accent/12 border border-accent/25 text-accent px-6 py-2.5 rounded-full text-sm font-bold mb-8 backdrop-blur-sm animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse-soft" />
              Live Across Nairobi & Expanding
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white mb-6 leading-[1.05] tracking-tight font-display animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Your Outlet.<br />
              <span className="gradient-text">Your Way.</span>
            </h1>

            <p className="text-lg md:text-xl text-white/60 mb-8 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.3s' }}>
              Order from <strong className="text-white/90">your favourite outlet</strong> — not ours. 
              We deliver what you want, from where you want, with <strong className="text-white/90">zero hidden fees</strong>.
            </p>

            {/* Trust strip — unique to BLAZENTRA */}
            <div className="flex flex-wrap justify-center gap-3 mb-10 animate-slide-up" style={{ animationDelay: '0.35s' }}>
              {[
                { icon: Eye, label: 'Transparent Pricing' },
                { icon: ThermometerSun, label: 'Quality Protected' },
                { icon: BadgeCheck, label: 'Verified Riders' },
                { icon: Headphones, label: 'Human Support' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="trust-badge backdrop-blur-sm">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <Link to="/marketplace">
                <Button size="lg" className="h-14 px-10 text-base font-extrabold bg-accent hover:bg-accent/90 text-white shadow-2xl shadow-accent/30 gap-3 w-full sm:w-auto rounded-2xl">
                  Shop the Marketplace
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/order">
                <Button size="lg" variant="outline" className="h-14 px-10 text-base font-bold border-white/25 text-white hover:bg-white/10 backdrop-blur-sm gap-3 w-full sm:w-auto rounded-2xl">
                  Place Custom Order
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Home Services teaser */}
            <Link to="/home-services" className="inline-flex items-center gap-2 text-gold hover:text-gold/80 font-bold text-sm mb-12 group animate-slide-up" style={{ animationDelay: '0.45s' }}>
              <Sparkles className="w-4 h-4" />
              NEW: Book home cleaning, laundry & more
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-slide-up" style={{ animationDelay: '0.5s' }}>
              {[
                { value: '50K+', label: 'Happy Customers', icon: Users },
                { value: '500+', label: 'Local Vendors', icon: Store },
                { value: '30min', label: 'Avg Delivery', icon: Clock },
                { value: '4.8★', label: 'App Rating', icon: Star },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label} className="card-glass rounded-2xl p-4 text-center">
                  <Icon className="w-5 h-5 text-accent mx-auto mb-1.5" />
                  <p className="text-2xl font-extrabold text-white font-display">{value}</p>
                  <p className="text-white/45 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 20C1200 70 900 0 720 30C540 60 240 10 0 50L0 80Z" fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* ═══════════════ WHAT MAKES US DIFFERENT ═══════════════ */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-accent font-extrabold tracking-[0.25em] text-xs uppercase">The BLAZENTRA Difference</span>
            <h2 className="text-4xl md:text-5xl font-extrabold mt-3 mb-4 font-display">
              We Fix What Others <span className="gradient-text">Got Wrong.</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
              No surge pricing. No cold food. No bot support. Just honest delivery done right — with your favourite outlet, always.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {[
              {
                icon: DollarSign,
                title: 'Zero Hidden Fees',
                desc: 'Flat delivery pricing upfront. No surge, no surprises. You see exactly what you pay before checkout.',
                gradient: 'gradient-accent',
                glow: 'group-hover:shadow-glow',
              },
              {
                icon: ThermometerSun,
                title: 'Quality Protected',
                desc: 'Insulated delivery bags. Food arrives hot. Fragile items handled with care. Quality scores for every rider.',
                gradient: 'gradient-gold',
                glow: 'group-hover:shadow-gold',
              },
              {
                icon: MapPin,
                title: 'Your Outlet, Not Ours',
                desc: 'Order from ANY shop or restaurant you love — not just our partners. We pick it up and deliver to you.',
                gradient: 'gradient-accent',
                glow: 'group-hover:shadow-glow',
              },
              {
                icon: Headphones,
                title: 'Real Humans, Fast',
                desc: 'No chatbots. Real people on WhatsApp & call. We resolve issues in minutes, not hours.',
                gradient: 'gradient-gold',
                glow: 'group-hover:shadow-gold',
              },
            ].map(({ icon: Icon, title, desc, gradient, glow }) => (
              <div key={title} className={`group relative bg-card border border-border rounded-3xl p-7 hover:border-accent/40 transition-all duration-400 card-elevated overflow-hidden ${glow}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-accent/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className={`w-14 h-14 rounded-2xl ${gradient} flex items-center justify-center mb-5 shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-extrabold text-lg mb-3 font-display">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TRANSPARENT PRICING STRIP ═══════════════ */}
      <section className="py-16 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-gold font-extrabold tracking-widest text-xs uppercase mb-4">
              <Sparkles className="w-4 h-4" />
              Pricing Promise
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-6 font-display">
              What You See Is What You Pay.
            </h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                { label: 'Base Fee', value: 'From Ksh 100', sub: 'Flat rate per category' },
                { label: 'Distance', value: 'Ksh 15/km', sub: 'No surge, ever' },
                { label: 'Extra Items', value: 'Ksh 10 each', sub: 'Transparent add-on' },
              ].map(({ label, value, sub }) => (
                <div key={label} className="bg-card border border-border rounded-2xl p-6 card-elevated">
                  <p className="text-muted-foreground text-sm font-semibold mb-2">{label}</p>
                  <p className="text-3xl font-extrabold gradient-text font-display">{value}</p>
                  <p className="text-muted-foreground text-xs mt-1">{sub}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm mt-6">
              Peak-hour adjustments are <strong className="text-foreground">capped at 20%</strong> — never more. Check our{' '}
              <Link to="/order" className="text-accent font-semibold hover:underline">pricing calculator</Link> for exact costs.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════ CATEGORIES ═══════════════ */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-accent font-extrabold tracking-[0.25em] text-xs uppercase">Explore</span>
              <h2 className="text-4xl font-extrabold mt-1 font-display">Shop by Category</h2>
            </div>
            <Link to="/marketplace" className="hidden sm:flex items-center gap-1 text-accent font-bold text-sm hover:gap-2 transition-all">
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

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="py-20 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-accent font-extrabold tracking-[0.25em] text-xs uppercase">Simple Process</span>
            <h2 className="text-4xl font-extrabold mt-2 font-display">Order in 3 Easy Steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', icon: Package, title: 'Browse & Choose', desc: 'Pick from hundreds of local vendors and products across 12 categories — or tell us any outlet.' },
              { step: '02', icon: Truck, title: 'We Pick It Up', desc: 'Our verified riders collect your order with insulated bags. Quality protected from pickup to drop-off.' },
              { step: '03', icon: CheckCircle, title: 'Delivered Fresh', desc: 'Track live on the map. Pay on delivery or via M-Pesa. Rate your rider and vendor.' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center group">
                <div className="w-20 h-20 gradient-hero rounded-full flex items-center justify-center mx-auto mb-5 shadow-xl relative group-hover:shadow-glow transition-shadow duration-500">
                  <Icon className="w-9 h-9 text-white" />
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full text-white font-extrabold text-xs flex items-center justify-center shadow-lg">
                    {step}
                  </span>
                </div>
                <h3 className="font-extrabold text-xl mb-2 font-display">{title}</h3>
                <p className="text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ VENDOR & RIDER EMPOWERMENT ═══════════════ */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Vendors */}
            <div className="bg-card border border-border rounded-3xl p-8 card-elevated">
              <div className="w-14 h-14 gradient-accent rounded-2xl flex items-center justify-center mb-5 shadow-lg">
                <Store className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold mb-3 font-display">For Vendors</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We charge <strong className="text-foreground">the lowest commissions in Kenya</strong>. Your products, your pricing. We just deliver.
              </p>
              <ul className="space-y-2 text-sm mb-6">
                {['Fair commission — keep more profit', 'Free product listing & dashboard', 'Real-time order & analytics', 'Direct customer reviews'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/vendor/register">
                <Button className="bg-accent hover:bg-accent/90 text-white font-bold gap-2 rounded-xl">
                  <Store className="w-4 h-4" /> Join as Vendor
                </Button>
              </Link>
            </div>

            {/* Riders */}
            <div className="bg-card border border-border rounded-3xl p-8 card-elevated">
              <div className="w-14 h-14 gradient-gold rounded-2xl flex items-center justify-center mb-5 shadow-lg">
                <Bike className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold mb-3 font-display">For Riders</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Earn fairly. Get paid daily. We invest in our riders because <strong className="text-foreground">you are the brand</strong>.
              </p>
              <ul className="space-y-2 text-sm mb-6">
                {['Competitive pay per delivery', 'Quality bonus & punctuality rewards', 'Background-verified badge', 'Insurance & welfare support'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-4 h-4 text-gold flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/rider/register">
                <Button variant="outline" className="font-bold gap-2 rounded-xl border-gold/50 text-gold hover:bg-gold/10">
                  <Bike className="w-4 h-4" /> Join as Rider
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FINAL CTA ═══════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-accent/25 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-gold/15 rounded-full blur-[80px]" />

        <div className="container mx-auto px-4 relative text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 font-display">
            Ready for Delivery<br />
            <span className="gradient-text">Done Differently?</span>
          </h2>
          <p className="text-white/65 mb-10 max-w-lg mx-auto text-lg">
            Join thousands of Kenyans who choose BLAZENTRA for honest, fresh, and fast deliveries — every time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/marketplace">
              <Button size="lg" className="h-14 px-10 font-extrabold bg-accent hover:bg-accent/90 text-white shadow-2xl shadow-accent/30 gap-2 w-full sm:w-auto rounded-2xl">
                Shop Now <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/track">
              <Button size="lg" variant="outline" className="h-14 px-10 font-bold border-white/25 text-white hover:bg-white/10 backdrop-blur-sm w-full sm:w-auto rounded-2xl">
                Track My Order
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="bg-card border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src={blazentraLogo} alt="BLAZENTRA" className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <p className="font-extrabold text-lg leading-tight font-display">BLAZENTRA GROUP LTD</p>
                <p className="text-accent text-xs font-bold tracking-[0.2em]">NAIROBI, KENYA</p>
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
