import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Mail, Lock, User, ArrowRight, Store, Eye, EyeOff } from 'lucide-react';
import { blazentraFullLogo } from '@/assets/logo';

type AuthMode = 'login' | 'signup';

const Auth = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [isFirstUser, setIsFirstUser] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    businessName: '',
    phone: '',
  });
  const [signupAsVendor, setSignupAsVendor] = useState(false);

  useEffect(() => {
    checkIfFirstUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setTimeout(() => {
          checkUserRoleAndRedirect(session.user.id);
        }, 0);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        checkUserRoleAndRedirect(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkIfFirstUser = async () => {
    const { count } = await supabase
      .from('user_roles')
      .select('*', { count: 'exact', head: true });
    
    setIsFirstUser(count === 0);
  };

  const checkUserRoleAndRedirect = async (userId: string) => {
    // Check user roles
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    // Check if user is a rider
    const { data: vendorData } = await supabase
      .from('vendors')
      .select('is_rider, approval_status')
      .eq('user_id', userId)
      .maybeSingle();

    const isAdmin = roles?.some(r => r.role === 'admin');
    const isVendor = roles?.some(r => r.role === 'vendor');
    const isRider = vendorData?.is_rider === true;

    if (isAdmin) {
      navigate('/admin');
    } else if (isRider) {
      navigate('/rider');
    } else if (isVendor && !isRider) {
      navigate('/vendor');
    } else {
      navigate('/');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              full_name: formData.fullName,
            },
          },
        });

        if (error) throw error;

        if (data.user) {
          // First user becomes admin automatically
          if (isFirstUser) {
            await supabase.from('user_roles').insert({
              user_id: data.user.id,
              role: 'admin',
            });
            toast.success('Admin account created! You are the first admin.');
          } else if (signupAsVendor) {
            // Vendor signup
            await supabase.from('user_roles').insert({
              user_id: data.user.id,
              role: 'vendor',
            });

            await supabase.from('vendors').insert({
              user_id: data.user.id,
              business_name: formData.businessName,
              phone: formData.phone,
              email: formData.email,
              is_rider: false,
              approval_status: 'pending',
            });
            toast.success('Vendor account created! Awaiting approval.');
          } else {
            // Regular user
            await supabase.from('user_roles').insert({
              user_id: data.user.id,
              role: 'user',
            });
            toast.success('Account created successfully!');
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;
        toast.success('Welcome back!');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      if (error.message?.includes('already registered')) {
        toast.error('This email is already registered. Please sign in instead.');
      } else {
        toast.error(error.message || 'Authentication failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-background via-secondary/30 to-background">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <img src={blazentraFullLogo} alt="BLAZENTRA" className="h-28 mx-auto mb-4 rounded-xl" />
          <h1 className="text-2xl font-bold">
            {mode === 'login' ? 'Welcome Back' : isFirstUser ? 'Create Admin Account' : 'Create Account'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {mode === 'login' 
              ? 'Sign in to manage your orders' 
              : isFirstUser 
                ? 'You will be the first admin of BLAZENTRA'
                : 'Join BLAZENTRA'}
          </p>
          {isFirstUser && mode === 'signup' && (
            <div className="mt-3 bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-medium">
              🎉 First user signup - You'll become the admin!
            </div>
          )}
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-elevated">
          {mode === 'signup' && !isFirstUser && (
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setSignupAsVendor(!signupAsVendor)}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  signupAsVendor
                    ? 'gradient-accent text-white'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                <Store className="w-5 h-5" />
                {signupAsVendor ? 'Signing up as Vendor' : 'Sign up as Vendor?'}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {signupAsVendor && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Business Name</label>
                      <Input
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleInputChange}
                        placeholder="Your Business Name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Phone Number</label>
                      <Input
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="07XXXXXXXX"
                        required
                      />
                    </div>
                  </>
                )}
              </>
            )}

            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="you@example.com"
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {showPassword ? 'Click eye to hide password' : 'Click eye to show password'}
              </p>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                'Please wait...'
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : isFirstUser ? 'Create Admin Account' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-muted-foreground hover:text-accent"
            >
              {mode === 'login' 
                ? "Don't have an account? Sign up" 
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;