import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { 
  Shield, UserCheck, Trash2, Plus, ArrowLeft, 
  Phone, User, CheckCircle, XCircle, Edit2 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TrustedCustomer {
  id: string;
  phone: string;
  customer_name: string | null;
  is_trusted: boolean;
  waive_deposit: boolean;
  deposit_percentage: number;
  notes: string | null;
  created_at: string;
}

const TrustedCustomers = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<TrustedCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    phone: '',
    customer_name: '',
    waive_deposit: true,
    deposit_percentage: 0,
    notes: '',
  });

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  const checkAdminAndLoad = async () => {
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

    loadCustomers();
  };

  const loadCustomers = async () => {
    const { data, error } = await supabase
      .from('trusted_customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading trusted customers:', error);
      toast.error('Failed to load trusted customers');
    } else {
      setCustomers(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneClean = formData.phone.replace(/\D/g, '');
    if (phoneClean.length < 9) {
      toast.error('Please enter a valid phone number');
      return;
    }

    const customerData = {
      phone: phoneClean,
      customer_name: formData.customer_name || null,
      waive_deposit: formData.waive_deposit,
      deposit_percentage: formData.waive_deposit ? 0 : formData.deposit_percentage,
      notes: formData.notes || null,
      is_trusted: true,
    };

    if (editingId) {
      const { error } = await supabase
        .from('trusted_customers')
        .update(customerData)
        .eq('id', editingId);

      if (error) {
        toast.error('Failed to update trusted customer');
      } else {
        toast.success('Trusted customer updated');
        loadCustomers();
      }
    } else {
      const { error } = await supabase
        .from('trusted_customers')
        .insert(customerData);

      if (error) {
        if (error.code === '23505') {
          toast.error('This phone number is already registered');
        } else {
          toast.error('Failed to add trusted customer');
        }
      } else {
        toast.success('Trusted customer added');
        loadCustomers();
      }
    }

    resetForm();
  };

  const handleEdit = (customer: TrustedCustomer) => {
    setEditingId(customer.id);
    setFormData({
      phone: customer.phone,
      customer_name: customer.customer_name || '',
      waive_deposit: customer.waive_deposit,
      deposit_percentage: customer.deposit_percentage,
      notes: customer.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('trusted_customers')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to remove trusted customer');
    } else {
      toast.success('Trusted customer removed');
      loadCustomers();
    }
  };

  const toggleTrusted = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('trusted_customers')
      .update({ is_trusted: !currentStatus })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success(currentStatus ? 'Customer untrusted' : 'Customer trusted');
      loadCustomers();
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      phone: '',
      customer_name: '',
      waive_deposit: true,
      deposit_percentage: 0,
      notes: '',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-accent mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading trusted customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Shield className="w-6 h-6 text-accent" />
                Trusted Customers
              </h1>
              <p className="text-muted-foreground text-sm">
                Manage customers who can skip the 70% deposit requirement
              </p>
            </div>
          </div>
          <Button variant="accent" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
            <h2 className="font-bold text-lg mb-4">
              {editingId ? 'Edit Trusted Customer' : 'Add Trusted Customer'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Phone Number *</label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">+254</span>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      placeholder="7XXXXXXXX"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Customer Name</label>
                  <Input
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    placeholder="e.g., John Doe"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.waive_deposit}
                    onChange={(e) => setFormData({ ...formData, waive_deposit: e.target.checked })}
                    className="w-4 h-4 rounded border-input"
                  />
                  <span className="text-sm font-medium">Waive 70% Deposit Completely</span>
                </label>
              </div>

              {!formData.waive_deposit && (
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Custom Deposit Percentage (0-70%)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={70}
                    value={formData.deposit_percentage}
                    onChange={(e) => setFormData({ ...formData, deposit_percentage: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter 0 for no deposit, or a percentage (e.g., 30 for 30% deposit)
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5">Notes</label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Why is this customer trusted? (optional)"
                  rows={2}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" variant="accent">
                  {editingId ? 'Update' : 'Add'} Customer
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Customers List */}
        {customers.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl">
            <UserCheck className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Trusted Customers</h3>
            <p className="text-muted-foreground mb-4">
              Add customers who should be able to skip the deposit requirement
            </p>
            <Button variant="accent" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Customer
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {customers.map((customer) => (
              <div
                key={customer.id}
                className={`bg-card rounded-xl p-4 shadow-sm flex items-center justify-between ${
                  !customer.is_trusted ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    customer.is_trusted ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <UserCheck className={`w-6 h-6 ${customer.is_trusted ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{customer.customer_name || 'Unknown'}</span>
                      {customer.is_trusted ? (
                        <Badge className="bg-green-100 text-green-700">Trusted</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      <span>+254 {customer.phone}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {customer.waive_deposit 
                        ? '✓ No deposit required' 
                        : `${customer.deposit_percentage}% deposit required`}
                      {customer.notes && ` • ${customer.notes}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleTrusted(customer.id, customer.is_trusted)}
                    title={customer.is_trusted ? 'Mark as untrusted' : 'Mark as trusted'}
                  >
                    {customer.is_trusted ? (
                      <XCircle className="w-4 h-4 text-orange-500" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(customer)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(customer.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrustedCustomers;
