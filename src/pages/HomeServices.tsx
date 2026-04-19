import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight, Sparkles, Shirt, Droplets, UtensilsCrossed, Home as HomeIcon,
  HandHelping, MapPin, Star, Shield, Wallet, Calendar, Bell, BadgeCheck,
  ClipboardList, Users, MessageSquare,
} from 'lucide-react';

const services = [
  { icon: Sparkles, title: 'House Cleaning', desc: 'Deep clean, weekly tidy or move-out clean.', from: 'From Ksh 800' },
  { icon: Shirt, title: 'Laundry & Washing', desc: 'Pickup, wash, fold & return.', from: 'From Ksh 300' },
  { icon: Droplets, title: 'Ironing', desc: 'Crisp shirts and uniforms ready in hours.', from: 'From Ksh 200' },
  { icon: UtensilsCrossed, title: 'Dishwashing', desc: 'Post-event or daily dish help.', from: 'From Ksh 250' },
  { icon: HandHelping, title: 'General Home Help', desc: 'Errands, organising, light tasks.', from: 'From Ksh 500' },
  { icon: HomeIcon, title: 'Custom Request', desc: 'Tell us what you need — we match a worker.', from: 'Quote on request' },
];

const HomeServices = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden gradient-hero">
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-accent/20 rounded-full blur-[140px] animate-float" />
        <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-accent/15 border border-accent/30 text-accent px-4 py-1.5 rounded-full text-xs font-bold mb-6 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              NEW · BLAZENTRA Home Services
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white font-display leading-tight mb-5">
              Home help, <span className="gradient-text">on demand.</span>
            </h1>
            <p className="text-white/70 text-lg mb-8 max-w-2xl">
              Cleaning, laundry, ironing, dishwashing & more — book a verified worker near you in minutes.
              Transparent pricing. M-Pesa payments. Real reviews.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/home-services/request">
                <Button size="lg" className="h-13 px-8 bg-accent hover:bg-accent/90 text-white rounded-2xl font-bold gap-2">
                  Request a Service <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/home-services/worker/register">
                <Button size="lg" variant="outline" className="h-13 px-8 border-white/25 text-white hover:bg-white/10 rounded-2xl font-bold">
                  Become a Worker
                </Button>
              </Link>
              <Link to="/home-services/my-jobs">
                <Button size="lg" variant="ghost" className="h-13 px-8 text-white hover:bg-white/10 rounded-2xl font-bold">
                  My Jobs
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-2 mt-8">
              {['ID-Verified Workers', 'M-Pesa Secure', '5★ Review System', 'Dispute Protection'].map((t) => (
                <Badge key={t} variant="secondary" className="bg-white/10 text-white border-white/20 backdrop-blur-sm">
                  <BadgeCheck className="w-3 h-3 mr-1" /> {t}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <span className="text-accent font-extrabold tracking-widest text-xs uppercase">What we offer</span>
            <h2 className="text-3xl md:text-4xl font-extrabold font-display mt-2">Pick a service. We do the rest.</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
            {services.map(({ icon: Icon, title, desc, from }) => (
              <Card key={title} className="group hover:border-accent/50 hover:shadow-glow transition-all duration-300 cursor-pointer">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center mb-4 shadow-lg">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-extrabold text-lg mb-1.5 font-display">{title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-accent font-bold text-sm">{from}</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold font-display">How it works</h2>
            <p className="text-muted-foreground mt-2">Four simple steps from request to clean home.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-5 max-w-5xl mx-auto">
            {[
              { icon: ClipboardList, title: 'Post Request', desc: 'Service, location, time & budget.' },
              { icon: Users, title: 'Get Matched', desc: 'Nearby verified workers respond.' },
              { icon: Wallet, title: 'Pay via M-Pesa', desc: 'Secure upfront payment, held safely.' },
              { icon: Star, title: 'Rate & Review', desc: 'Help others find great workers.' },
            ].map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="bg-card border border-border rounded-2xl p-6 text-center relative">
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-accent text-white font-extrabold flex items-center justify-center text-sm shadow-lg">
                  {i + 1}
                </div>
                <Icon className="w-8 h-8 text-accent mx-auto mb-3" />
                <h3 className="font-bold mb-1.5">{title}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & features */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto items-center">
            <div>
              <span className="text-accent font-extrabold tracking-widest text-xs uppercase">Trust & Safety</span>
              <h2 className="text-3xl md:text-4xl font-extrabold font-display mt-2 mb-5">
                Verified workers. <br /> Protected payments.
              </h2>
              <div className="space-y-4">
                {[
                  { icon: Shield, title: 'ID & Phone Verified', desc: 'Every worker checked before joining.' },
                  { icon: Star, title: '5-Star Review System', desc: 'Real ratings from real clients.' },
                  { icon: MessageSquare, title: 'In-App Disputes', desc: 'Report issues, we resolve fast.' },
                  { icon: MapPin, title: 'Location Matching', desc: 'Nearby workers shown first.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold">{title}</h4>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Card className="card-elevated">
              <CardContent className="p-7">
                <div className="flex items-center gap-2 text-accent font-extrabold tracking-widest text-xs uppercase mb-4">
                  <Calendar className="w-4 h-4" /> Smart Features
                </div>
                <h3 className="text-2xl font-extrabold font-display mb-5">Built for busy Kenyans.</h3>
                <ul className="space-y-3">
                  {[
                    'Search & filter by service, price, rating',
                    'Booking calendar with reminders',
                    'Live job status — Pending → In Progress → Done',
                    'Push notifications for updates',
                    'Job history for clients & workers',
                    'Platform commission handled automatically',
                  ].map((item) => (
                    <li key={item} className="flex gap-2 text-sm">
                      <BadgeCheck className="w-5 h-5 text-accent flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 p-4 rounded-xl bg-accent/5 border border-accent/20 flex items-center gap-3">
                  <Bell className="w-5 h-5 text-accent" />
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">Coming soon.</strong> Join the waitlist to be matched first when we launch in your area.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-black/30" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white font-display mb-5">
            Ready to reclaim your weekend?
          </h2>
          <p className="text-white/70 text-lg mb-8">
            Book trusted home help in minutes. Only on BLAZENTRA.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/home-services/request">
              <Button size="lg" className="h-13 px-8 bg-accent hover:bg-accent/90 text-white rounded-2xl font-bold gap-2">
                Request a Service <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/">
              <Button size="lg" variant="outline" className="h-13 px-8 border-white/25 text-white hover:bg-white/10 rounded-2xl font-bold">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeServices;
