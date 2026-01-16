import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  Users, Store, Shield, Search, UserPlus, Trash2, 
  CheckCircle, XCircle, Phone, Mail, ArrowLeft, Settings
} from 'lucide-react';
import blazentraLogo from '@/assets/blazentra-logo.png';

interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'vendor' | 'user';
  created_at: string;
}

interface Vendor {
  id: string;
  user_id: string | null;
  business_name: string;
  phone: string;
  email: string | null;
  is_active: boolean;
  created_at: string;
}

const AdminManagement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'admins' | 'vendors' | 'settings'>('admins');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user) {
      navigate('/auth');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .eq('role', 'admin');

    if (!roles || roles.length === 0) {
      toast.error('Access denied. Admin only.');
      navigate('/');
      return;
    }

    setIsAdmin(true);
    setLoading(false);
    loadData();
  };

  const loadData = async () => {
    // Load all user roles
    const { data: rolesData, error: rolesError } = await supabase
      .from('user_roles')
      .select('user_id, role, created_at');

    if (rolesError) {
      console.error('Error loading roles:', rolesError);
    }

    // Load all profiles (admin can now see all)
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, full_name');

    if (profilesError) {
      console.error('Error loading profiles:', profilesError);
    }

    // Combine data - show all profiles, even those without roles
    const usersMap = new Map<string, UserWithRole>();
    
    // First add all profiles
    profilesData?.forEach(profile => {
      usersMap.set(profile.user_id, {
        id: profile.user_id,
        email: '',
        full_name: profile.full_name || null,
        role: 'user',
        created_at: '',
      });
    });
    
    // Then update with role data
    rolesData?.forEach(role => {
      const existing = usersMap.get(role.user_id);
      if (existing) {
        existing.role = role.role as 'admin' | 'vendor' | 'user';
        existing.created_at = role.created_at;
      } else {
        usersMap.set(role.user_id, {
          id: role.user_id,
          email: '',
          full_name: null,
          role: role.role as 'admin' | 'vendor' | 'user',
          created_at: role.created_at,
        });
      }
    });

    setUsers(Array.from(usersMap.values()));

    // Load all vendors including pending ones
    const { data: vendorsData, error: vendorsError } = await supabase
      .from('vendors')
      .select('*')
      .order('created_at', { ascending: false });

    if (vendorsError) {
      console.error('Error loading vendors:', vendorsError);
      toast.error('Failed to load vendors');
    }

    console.log('Loaded vendors:', vendorsData?.length || 0);
    setVendors((vendorsData || []) as Vendor[]);
  };

  const addAdminByEmail = async () => {
    if (!newAdminEmail.trim()) {
      toast.error('Please enter an email');
      return;
    }

    setAddingAdmin(true);

    try {
      // Look up the user by email in profiles table
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .limit(100);

      if (profileError) throw profileError;

      // We need to check auth.users table - but since we can't query it directly,
      // we'll create a pending admin entry that will be applied when user signs up
      // For now, show helpful message
      
      // Check if we have any users to show
      if (!profiles || profiles.length === 0) {
        toast.info(`No users found. Ask the user with email "${newAdminEmail}" to sign up first, then you can promote them.`);
      } else {
        toast.info(`To add an admin: Find the user in the list below and click "Make Admin". If they haven't signed up yet, ask them to sign up first.`);
      }
      
      setNewAdminEmail('');
      loadData();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to search for user');
    } finally {
      setAddingAdmin(false);
    }
  };

  const promoteToAdmin = async (userId: string) => {
    const { error } = await supabase
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: 'admin',
      }, { onConflict: 'user_id,role' });

    if (error) {
      // If user already has a role, update it
      const { error: insertError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'admin',
        });
      
      if (insertError) {
        toast.error('Failed to promote user');
        return;
      }
    }

    toast.success('User promoted to admin');
    loadData();
  };

  const removeRole = async (userId: string, role: 'admin' | 'vendor' | 'user') => {
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role', role);

    if (error) {
      toast.error('Failed to remove role');
      return;
    }

    toast.success('Role removed');
    loadData();
  };

  const toggleVendorStatus = async (vendorId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('vendors')
      .update({ is_active: !currentStatus })
      .eq('id', vendorId);

    if (error) {
      toast.error('Failed to update vendor status');
      return;
    }

    toast.success(`Vendor ${!currentStatus ? 'activated' : 'deactivated'}`);
    loadData();
  };

  const sendTestSMS = async (phone: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-sms', {
        body: {
          to: phone,
          message: 'Test SMS from BLAZENTRA Admin Panel',
        },
      });

      if (error) throw error;
      toast.success('Test SMS sent!');
    } catch (error) {
      console.error('SMS error:', error);
      toast.error('Failed to send SMS');
    }
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.includes(searchQuery.toLowerCase())
  );

  const filteredVendors = vendors.filter(v =>
    v.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.phone.includes(searchQuery)
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg">
                <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Management</h1>
                <p className="text-muted-foreground text-sm">Manage admins, vendors & system settings</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Orders
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'admins', label: 'Admins & Users', icon: Users },
            { id: 'vendors', label: 'Vendors', icon: Store },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === tab.id
                  ? 'gradient-accent text-white'
                  : 'bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="pl-10"
          />
        </div>

        {/* Admins & Users Tab */}
        {activeTab === 'admins' && (
          <div className="space-y-6">
            {/* Add Admin Section */}
            <div className="bg-card rounded-2xl p-6 shadow-elevated">
              <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary" />
                Add New Admin
              </h2>
              <div className="flex gap-2">
                <Input
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Enter user email address"
                  type="email"
                />
                <Button onClick={addAdminByEmail} disabled={addingAdmin}>
                  {addingAdmin ? 'Adding...' : 'Add Admin'}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Note: The user must first sign up, then you can promote them to admin.
              </p>
            </div>

            {/* Users List */}
            <div className="bg-card rounded-2xl p-6 shadow-elevated">
              <h2 className="font-bold text-lg mb-4">All Users with Roles ({filteredUsers.length})</h2>
              {filteredUsers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No users found</p>
              ) : (
                <div className="space-y-3">
                  {filteredUsers.map(user => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl"
                    >
                      <div>
                        <p className="font-medium">{user.full_name || 'Unnamed User'}</p>
                        <p className="text-sm text-muted-foreground">ID: {user.id.slice(0, 8)}...</p>
                        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                          user.role === 'admin' 
                            ? 'bg-primary/20 text-primary' 
                            : user.role === 'vendor'
                            ? 'bg-accent/20 text-accent'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {user.role.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {user.role !== 'admin' && (
                          <Button size="sm" variant="outline" onClick={() => promoteToAdmin(user.id)}>
                            <Shield className="w-4 h-4 mr-1" />
                            Make Admin
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          onClick={() => removeRole(user.id, user.role)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vendors Tab */}
        {activeTab === 'vendors' && (
          <div className="bg-card rounded-2xl p-6 shadow-elevated">
            <h2 className="font-bold text-lg mb-4">All Vendors ({filteredVendors.length})</h2>
            {filteredVendors.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No vendors found</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredVendors.map(vendor => (
                  <div
                    key={vendor.id}
                    className="p-4 bg-secondary/50 rounded-xl border border-border/50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{vendor.business_name}</h3>
                        <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                          vendor.is_active 
                            ? 'bg-green-500/20 text-green-600' 
                            : 'bg-red-500/20 text-red-600'
                        }`}>
                          {vendor.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant={vendor.is_active ? 'destructive' : 'default'}
                        onClick={() => toggleVendorStatus(vendor.id, vendor.is_active)}
                      >
                        {vendor.is_active ? (
                          <>
                            <XCircle className="w-4 h-4 mr-1" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Activate
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span>{vendor.phone}</span>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-6 px-2 text-xs"
                          onClick={() => sendTestSMS(vendor.phone)}
                        >
                          Send Test SMS
                        </Button>
                      </div>
                      {vendor.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          <span>{vendor.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl p-6 shadow-elevated">
              <h2 className="font-bold text-lg mb-4">SMS Notifications</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl">
                  <div>
                    <p className="font-medium">Order Confirmation SMS</p>
                    <p className="text-sm text-muted-foreground">Send SMS when order is placed</p>
                  </div>
                  <div className="text-green-500 font-medium">Enabled</div>
                </div>
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl">
                  <div>
                    <p className="font-medium">Order Status Updates</p>
                    <p className="text-sm text-muted-foreground">Notify customers on status change</p>
                  </div>
                  <div className="text-green-500 font-medium">Enabled</div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-elevated">
              <h2 className="font-bold text-lg mb-4">Quick Actions</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <Button variant="outline" className="justify-start h-auto py-4" onClick={() => navigate('/admin')}>
                  <div className="text-left">
                    <p className="font-medium">View All Orders</p>
                    <p className="text-sm text-muted-foreground">Go to orders dashboard</p>
                  </div>
                </Button>
                <Button variant="outline" className="justify-start h-auto py-4" onClick={() => toast.info('Feature coming soon')}>
                  <div className="text-left">
                    <p className="font-medium">Export Reports</p>
                    <p className="text-sm text-muted-foreground">Download order reports</p>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminManagement;
