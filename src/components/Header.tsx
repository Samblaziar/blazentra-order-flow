import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Search, Settings, Menu, X, Store, User, LogIn, ShoppingCart, Heart, Bike } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/contexts/CartContext';
import blazentraLogo from '@/assets/blazentra-logo.png';
import { NotificationBell } from './NotificationBell';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isRider, setIsRider] = useState(false);
  const { getItemCount } = useCart();

  useEffect(() => {
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session);
      if (session?.user) {
        checkUserRole(session.user.id);
      } else {
        setUserRole(null);
        setIsRider(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsLoggedIn(!!session);
    if (session?.user) {
      checkUserRole(session.user.id);
    }
  };

  const checkUserRole = async (userId: string) => {
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    const { data: vendorData } = await supabase
      .from('vendors')
      .select('is_rider')
      .eq('user_id', userId)
      .maybeSingle();

    if (roles?.some(r => r.role === 'admin')) {
      setUserRole('admin');
    } else if (vendorData?.is_rider) {
      setUserRole('rider');
      setIsRider(true);
    } else if (roles?.some(r => r.role === 'vendor')) {
      setUserRole('vendor');
    } else {
      setUserRole('user');
    }
  };

  const getDashboardLink = () => {
    if (userRole === 'admin') return '/admin';
    if (userRole === 'rider' || isRider) return '/rider';
    if (userRole === 'vendor') return '/vendor';
    return '/';
  };

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/order', label: 'Place Order' },
    { path: '/track', label: 'Track Order' },
    { path: '/marketplace', label: 'Shop' },
  ];

  const cartCount = getItemCount();

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <img src={blazentraLogo} alt="BLAZENTRA GROUP" className="h-10 w-10 rounded-lg object-cover" />
            <div className="hidden sm:block">
              <span className="font-bold text-lg text-foreground tracking-wide">BLAZENTRA</span>
              <span className="text-xs block text-accent font-semibold -mt-1">GROUP</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium text-sm transition-all',
                  location.pathname === link.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Cart Button */}
            <Link to="/cart">
              <Button variant="ghost" size="icon" className="relative" title="Shopping Cart">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* Wishlist Button */}
            <Link to="/wishlist">
              <Button variant="ghost" size="icon" className="hidden sm:flex" title="Wishlist">
                <Heart className="w-5 h-5" />
              </Button>
            </Link>

            <Link to="/track">
              <Button variant="ghost" size="icon" className="hidden sm:flex" title="Track Order">
                <Search className="w-5 h-5" />
              </Button>
            </Link>
            
            {isLoggedIn && <NotificationBell />}

            {isLoggedIn ? (
              <>
                {/* Dashboard button based on role */}
                <Link to={getDashboardLink()}>
                  <Button variant="ghost" size="icon" title={
                    userRole === 'admin' ? 'Admin Dashboard' :
                    userRole === 'rider' || isRider ? 'Rider Dashboard' :
                    userRole === 'vendor' ? 'Vendor Dashboard' : 'Dashboard'
                  }>
                    {userRole === 'admin' ? <Settings className="w-5 h-5" /> :
                     userRole === 'rider' || isRider ? <Bike className="w-5 h-5" /> :
                     <Store className="w-5 h-5" />}
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/auth">
                <Button variant="accent" size="sm" className="gap-2">
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Login</span>
                </Button>
              </Link>
            )}

            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'block px-4 py-3 rounded-lg font-medium transition-all',
                  location.pathname === link.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <ShoppingCart className="w-4 h-4" />
              Cart {cartCount > 0 && `(${cartCount})`}
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Heart className="w-4 h-4" />
              Wishlist
            </Link>
            {isLoggedIn ? (
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                {userRole === 'rider' || isRider ? <Bike className="w-4 h-4" /> : <Store className="w-4 h-4" />}
                Dashboard
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-accent hover:text-accent/90"
              >
                <LogIn className="w-4 h-4" />
                Login / Sign Up
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}