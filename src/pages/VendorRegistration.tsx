import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Store, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { categoryLabels, ServiceCategory } from '@/types/order';
import { blazentraFullLogo } from '@/assets/logo';

const VendorRegistration = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [vendorData, setVendorData] = useState({
    businessName: '',
    phone: '',
    location: '',
    description: '',
  });
  
  const [selectedCategories, setSelectedCategories] = useState<ServiceCategory[]>([]);

  const handleCategoryToggle = (category: ServiceCategory) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (authData.password !== authData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (authData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!vendorData.businessName || !vendorData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create auth user with emailRedirectTo
      const redirectUrl = `${window.location.origin}/`;
      const { data: authResult, error: authError } = await supabase.auth.signUp({
        email: authData.email,
        password: authData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: vendorData.businessName,
          },
        },
      });
      
      if (authError) throw authError;
      if (!authResult.user) throw new Error('Failed to create account');
      
      // Wait a moment for the session to be established
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Add vendor role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: authResult.user.id,
          role: 'vendor',
        });
      
      if (roleError) {
        console.error('Role error:', roleError);
        // Continue anyway - profile creation might work
      }
      
      // Create vendor profile with pending approval
      const { error: vendorError } = await supabase
        .from('vendors')
        .insert({
          user_id: authResult.user.id,
          business_name: vendorData.businessName,
          phone: vendorData.phone,
          email: authData.email,
          location: vendorData.location || null,
          description: vendorData.description || null,
          categories: selectedCategories,
          approval_status: 'pending',
          is_active: false,
        });
      
      if (vendorError) {
        console.error('Vendor creation error:', vendorError);
        throw new Error('Failed to create vendor profile. Please contact support.');
      }
      
      toast.success('Registration successful! Your account is pending approval.');
      
      // Redirect to a pending page or home
      setTimeout(() => {
        navigate('/vendor');
      }, 1500);
      
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <img src={blazentraFullLogo} alt="BLAZENTRA" className="h-28 mx-auto mb-4 rounded-xl" />
          <h1 className="text-2xl font-bold mb-2">Become a Vendor</h1>
          <p className="text-muted-foreground">Join BLAZENTRA and grow your business</p>
        </div>
        
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                  step >= s
                    ? 'gradient-accent text-white'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-1 mx-2 rounded ${
                    step > s ? 'gradient-accent' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        
        {/* Step Labels */}
        <div className="flex justify-center gap-6 mb-8 text-xs text-muted-foreground">
          <span className={step >= 1 ? 'text-accent font-medium' : ''}>Account</span>
          <span className={step >= 2 ? 'text-accent font-medium' : ''}>Business</span>
          <span className={step >= 3 ? 'text-accent font-medium' : ''}>Services</span>
        </div>

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Create Your Account</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Email *</label>
              <Input
                type="email"
                value={authData.email}
                onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                placeholder="vendor@example.com"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Password *</label>
              <Input
                type="password"
                value={authData.password}
                onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                placeholder="Min. 6 characters"
                required
                minLength={6}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm Password *</label>
              <Input
                type="password"
                value={authData.confirmPassword}
                onChange={(e) => setAuthData({ ...authData, confirmPassword: e.target.value })}
                placeholder="Repeat your password"
                required
              />
            </div>
            
            <Button type="submit" variant="accent" className="w-full">
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="text-accent hover:underline"
              >
                Sign in
              </button>
            </p>
          </form>
        )}

        {/* Step 2: Business Details */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Business Details</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Business Name *</label>
              <Input
                value={vendorData.businessName}
                onChange={(e) => setVendorData({ ...vendorData, businessName: e.target.value })}
                placeholder="e.g., John's Kitchen"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone Number *</label>
              <Input
                value={vendorData.phone}
                onChange={(e) => setVendorData({ ...vendorData, phone: e.target.value })}
                placeholder="07XXXXXXXX"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Location</label>
              <Input
                value={vendorData.location}
                onChange={(e) => setVendorData({ ...vendorData, location: e.target.value })}
                placeholder="e.g., Westlands, Nairobi"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Business Description</label>
              <Textarea
                value={vendorData.description}
                onChange={(e) => setVendorData({ ...vendorData, description: e.target.value })}
                placeholder="Tell customers about your business..."
                rows={3}
              />
            </div>
            
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button type="submit" variant="accent" className="flex-1">
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: Select Categories */}
        {step === 3 && (
          <form onSubmit={handleFinalSubmit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Services You Offer</h2>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              Select all the categories that apply to your business
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              {(Object.entries(categoryLabels) as [ServiceCategory, string][]).map(([key, label]) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                    selectedCategories.includes(key)
                      ? 'gradient-accent text-white'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <Checkbox
                    checked={selectedCategories.includes(key)}
                    onCheckedChange={() => handleCategoryToggle(key)}
                    className="border-white data-[state=checked]:bg-white data-[state=checked]:text-primary"
                  />
                  <span className="font-medium text-sm">{label}</span>
                </label>
              ))}
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                type="submit" 
                variant="accent" 
                className="flex-1"
                disabled={isSubmitting || selectedCategories.length === 0}
              >
                {isSubmitting ? 'Creating...' : 'Complete Registration'}
                <Check className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default VendorRegistration;
