import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, Check, X, Store, Clock, CheckCircle, XCircle, Phone, Mail, MapPin } from 'lucide-react';
import blazentraLogo from '@/assets/logo';

interface Vendor {
  id: string;
  business_name: string;
  phone: string;
  email: string | null;
  location: string | null;
  description: string | null;
  categories: string[];
  approval_status: string;
  created_at: string;
  user_id: string | null;
}

const VendorApprovals = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate('/auth');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id);

    if (!roles?.some(r => r.role === 'admin')) {
      navigate('/');
      return;
    }

    loadVendors();
  };

  const loadVendors = async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load vendors');
    } else {
      setVendors(data || []);
    }
    setLoading(false);
  };

  const updateApprovalStatus = async (vendorId: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('vendors')
      .update({ 
        approval_status: status,
        is_active: status === 'approved',
      })
      .eq('id', vendorId);

    if (error) {
      toast.error('Failed to update vendor status');
    } else {
      toast.success(`Vendor ${status === 'approved' ? 'approved' : 'rejected'}`);
      loadVendors();
    }
  };

  const filteredVendors = vendors.filter(v => {
    if (filter === 'all') return true;
    return v.approval_status === filter;
  });

  const statusCounts = {
    all: vendors.length,
    pending: vendors.filter(v => v.approval_status === 'pending').length,
    approved: vendors.filter(v => v.approval_status === 'approved').length,
    rejected: vendors.filter(v => v.approval_status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => navigate('/admin')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <img src={blazentraLogo} alt="BLAZENTRA" className="h-10 w-10 rounded-lg" />
            <div>
              <h1 className="text-2xl font-bold">Vendor Approvals</h1>
              <p className="text-sm text-muted-foreground">Approve or reject vendor applications</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                filter === status
                  ? 'gradient-accent text-white'
                  : 'bg-card text-muted-foreground hover:bg-secondary'
              }`}
            >
              {status === 'pending' && <Clock className="w-4 h-4 inline-block mr-1" />}
              {status === 'approved' && <CheckCircle className="w-4 h-4 inline-block mr-1" />}
              {status === 'rejected' && <XCircle className="w-4 h-4 inline-block mr-1" />}
              {status.charAt(0).toUpperCase() + status.slice(1)} ({statusCounts[status]})
            </button>
          ))}
        </div>

        {/* Vendors List */}
        <div className="space-y-4">
          {filteredVendors.map((vendor) => (
            <div key={vendor.id} className="bg-card rounded-2xl p-6 shadow-elevated">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 gradient-hero rounded-xl flex items-center justify-center flex-shrink-0">
                    <Store className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{vendor.business_name}</h3>
                    <div className="flex flex-wrap gap-2 mt-1 mb-2">
                      {vendor.categories.map((cat) => (
                        <span key={cat} className="text-xs bg-secondary px-2 py-0.5 rounded-full">
                          {cat}
                        </span>
                      ))}
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {vendor.phone}
                      </div>
                      {vendor.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {vendor.email}
                        </div>
                      )}
                      {vendor.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {vendor.location}
                        </div>
                      )}
                    </div>
                    {vendor.description && (
                      <p className="text-sm mt-2">{vendor.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    vendor.approval_status === 'approved'
                      ? 'bg-accent/20 text-accent'
                      : vendor.approval_status === 'rejected'
                      ? 'bg-destructive/20 text-destructive'
                      : 'bg-yellow-500/20 text-yellow-600'
                  }`}>
                    {vendor.approval_status.charAt(0).toUpperCase() + vendor.approval_status.slice(1)}
                  </span>

                  {vendor.approval_status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => updateApprovalStatus(vendor.id, 'approved')}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateApprovalStatus(vendor.id, 'rejected')}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}

                  {vendor.approval_status !== 'pending' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateApprovalStatus(vendor.id, vendor.approval_status === 'approved' ? 'rejected' : 'approved')}
                    >
                      {vendor.approval_status === 'approved' ? 'Revoke' : 'Approve'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredVendors.length === 0 && (
          <div className="text-center py-12 bg-card rounded-2xl">
            <Store className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">
              No {filter === 'all' ? '' : filter} vendors found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorApprovals;
