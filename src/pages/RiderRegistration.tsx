import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Bike, ArrowRight, ArrowLeft, Check, Phone, MapPin, User, Eye, EyeOff } from 'lucide-react';
import { blazentraFullLogo } from '@/assets/logo';

const RiderRegistration = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [riderData, setRiderData] = useState({
    fullName: '',
    phone: '',
    idNumber: '',
    location: '',
    vehicleType: 'motorcycle',
    vehicleRegistration: '',
    experience: '',
  });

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
    
    if (!riderData.fullName || !riderData.phone || !riderData.idNumber) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!riderData.vehicleType) {
      toast.error('Please select your vehicle type');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create auth user
      const redirectUrl = `${window.location.origin}/`;
      const { data: authResult, error: authError } = await supabase.auth.signUp({
        email: authData.email,
        password: authData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: riderData.fullName,
          },
        },
      });
      
      if (authError) throw authError;
      if (!authResult.user) throw new Error('Failed to create account');
      
      // Wait for session
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Add vendor role (riders are tracked via is_rider flag in vendors table)
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: authResult.user.id,
          role: 'vendor' as const,
        });
      
      if (roleError) {
        console.error('Role error:', roleError);
      }
      
      // Create rider profile (as vendor with is_rider=true)
      const { error: riderError } = await supabase
        .from('vendors')
        .insert({
          user_id: authResult.user.id,
          business_name: `${riderData.fullName} (Rider)`,
          phone: riderData.phone,
          email: authData.email,
          location: riderData.location || null,
          description: `Rider - ${riderData.vehicleType}${riderData.vehicleRegistration ? ` (${riderData.vehicleRegistration})` : ''}. ID: ${riderData.idNumber}. ${riderData.experience || ''}`,
          categories: ['delivery'],
          approval_status: 'pending',
          is_active: false,
          is_rider: true,
        });
      
      if (riderError) {
        console.error('Rider creation error:', riderError);
        throw new Error('Failed to create rider profile. Please contact support.');
      }
      
      toast.success('Registration successful! Your account is pending approval.');
      
      setTimeout(() => {
        navigate('/rider');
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
          <h1 className="text-2xl font-bold mb-2">Become a Rider</h1>
          <p className="text-muted-foreground">Join BLAZENTRA delivery team</p>
        </div>
        
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                  step >= s
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-1 mx-2 rounded ${
                    step > s ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        
        {/* Step Labels */}
        <div className="flex justify-center gap-6 mb-8 text-xs text-muted-foreground">
          <span className={step >= 1 ? 'text-orange-500 font-medium' : ''}>Account</span>
          <span className={step >= 2 ? 'text-orange-500 font-medium' : ''}>Personal</span>
          <span className={step >= 3 ? 'text-orange-500 font-medium' : ''}>Vehicle</span>
        </div>

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Create Your Account</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Email *</label>
              <Input
                type="email"
                value={authData.email}
                onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                placeholder="rider@example.com"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Password *</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={authData.password}
                  onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                  placeholder="Min. 6 characters"
                  className="pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm Password *</label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  value={authData.confirmPassword}
                  onChange={(e) => setAuthData({ ...authData, confirmPassword: e.target.value })}
                  placeholder="Repeat your password"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="text-orange-500 hover:underline"
              >
                Sign in
              </button>
            </p>
          </form>
        )}

        {/* Step 2: Personal Details */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Personal Details</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name *</label>
              <Input
                value={riderData.fullName}
                onChange={(e) => setRiderData({ ...riderData, fullName: e.target.value })}
                placeholder="e.g., John Kamau"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone Number *</label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-3 py-2 bg-secondary rounded-lg">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">+254</span>
                </div>
                <Input
                  value={riderData.phone}
                  onChange={(e) => setRiderData({ ...riderData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="7XXXXXXXX"
                  required
                  className="flex-1"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">ID Number *</label>
              <Input
                value={riderData.idNumber}
                onChange={(e) => setRiderData({ ...riderData, idNumber: e.target.value })}
                placeholder="National ID Number"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5">Area of Operation</label>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <Input
                  value={riderData.location}
                  onChange={(e) => setRiderData({ ...riderData, location: e.target.value })}
                  placeholder="e.g., Westlands, Nairobi"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button type="submit" className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: Vehicle Details */}
        {step === 3 && (
          <form onSubmit={handleFinalSubmit} className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-bold text-lg">Vehicle Information</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Vehicle Type *</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'motorcycle', label: 'Motorcycle', icon: '🏍️' },
                  { id: 'bicycle', label: 'Bicycle', icon: '🚲' },
                  { id: 'car', label: 'Car', icon: '🚗' },
                  { id: 'walking', label: 'On Foot', icon: '🚶' },
                ].map((vehicle) => (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => setRiderData({ ...riderData, vehicleType: vehicle.id })}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      riderData.vehicleType === vehicle.id
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30'
                        : 'border-border hover:border-orange-300'
                    }`}
                  >
                    <span className="text-2xl">{vehicle.icon}</span>
                    <span className="font-medium text-sm">{vehicle.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {riderData.vehicleType !== 'walking' && riderData.vehicleType !== 'bicycle' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Vehicle Registration (Optional)
                </label>
                <Input
                  value={riderData.vehicleRegistration}
                  onChange={(e) => setRiderData({ ...riderData, vehicleRegistration: e.target.value.toUpperCase() })}
                  placeholder="e.g., KDA 123A"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Delivery Experience (Optional)
              </label>
              <Textarea
                value={riderData.experience}
                onChange={(e) => setRiderData({ ...riderData, experience: e.target.value })}
                placeholder="Tell us about your delivery experience..."
                rows={3}
              />
            </div>
            
            <div className="bg-orange-50 dark:bg-orange-950/30 rounded-xl p-4 border border-orange-200 dark:border-orange-800">
              <p className="text-sm text-orange-800 dark:text-orange-200">
                <strong>Note:</strong> Your application will be reviewed by our team. 
                You'll be notified once approved and can start accepting deliveries.
              </p>
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Complete Registration'}
                <Check className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RiderRegistration;