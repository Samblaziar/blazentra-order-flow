import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { ArrowLeft, Save, DollarSign, Truck, Package, Edit2, Check, X } from 'lucide-react';
import { categoryLabels, ServiceCategory } from '@/types/order';
import blazentraLogo from '@/assets/logo';

interface PricingRule {
  id: string;
  category: string;
  base_fee: number;
  per_km_rate: number;
  per_item_rate: number;
  min_order_value: number;
  is_active: boolean;
}

const PricingManagement = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PricingRule>>({});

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

    loadRules();
  };

  const loadRules = async () => {
    const { data, error } = await supabase
      .from('pricing_rules')
      .select('*')
      .order('category');

    if (error) {
      toast.error('Failed to load pricing rules');
    } else {
      setRules(data || []);
    }
    setLoading(false);
  };

  const startEdit = (rule: PricingRule) => {
    setEditingId(rule.id);
    setEditForm({
      base_fee: rule.base_fee,
      per_km_rate: rule.per_km_rate,
      per_item_rate: rule.per_item_rate,
      min_order_value: rule.min_order_value,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editingId) return;

    const { error } = await supabase
      .from('pricing_rules')
      .update({
        base_fee: editForm.base_fee,
        per_km_rate: editForm.per_km_rate,
        per_item_rate: editForm.per_item_rate,
        min_order_value: editForm.min_order_value,
      })
      .eq('id', editingId);

    if (error) {
      toast.error('Failed to update pricing');
    } else {
      toast.success('Pricing updated!');
      loadRules();
    }
    cancelEdit();
  };

  const toggleActive = async (rule: PricingRule) => {
    const { error } = await supabase
      .from('pricing_rules')
      .update({ is_active: !rule.is_active })
      .eq('id', rule.id);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success(rule.is_active ? 'Pricing disabled' : 'Pricing enabled');
      loadRules();
    }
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
              <h1 className="text-2xl font-bold">Pricing Management</h1>
              <p className="text-sm text-muted-foreground">Manage delivery fees per category</p>
            </div>
          </div>
        </div>

        {/* Pricing Rules Grid */}
        <div className="space-y-4">
          {rules.map((rule) => (
            <div 
              key={rule.id} 
              className={`bg-card rounded-2xl p-6 shadow-elevated transition-all ${
                !rule.is_active ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 gradient-accent rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">
                      {categoryLabels[rule.category as ServiceCategory] || rule.category}
                    </h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      rule.is_active 
                        ? 'bg-accent/20 text-accent' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {rule.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {editingId === rule.id ? (
                    <>
                      <Button size="sm" variant="accent" onClick={saveEdit}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        <X className="w-4 h-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="outline" onClick={() => startEdit(rule)}>
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant={rule.is_active ? 'outline' : 'accent'}
                        onClick={() => toggleActive(rule)}
                      >
                        {rule.is_active ? 'Disable' : 'Enable'}
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-4 gap-4">
                <div className="bg-secondary/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Package className="w-4 h-4" />
                    Base Fee
                  </div>
                  {editingId === rule.id ? (
                    <Input
                      type="number"
                      value={editForm.base_fee || ''}
                      onChange={(e) => setEditForm({ ...editForm, base_fee: Number(e.target.value) })}
                      className="h-8"
                    />
                  ) : (
                    <div className="text-xl font-bold">Ksh {rule.base_fee}</div>
                  )}
                </div>

                <div className="bg-secondary/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Truck className="w-4 h-4" />
                    Per KM
                  </div>
                  {editingId === rule.id ? (
                    <Input
                      type="number"
                      value={editForm.per_km_rate || ''}
                      onChange={(e) => setEditForm({ ...editForm, per_km_rate: Number(e.target.value) })}
                      className="h-8"
                    />
                  ) : (
                    <div className="text-xl font-bold">Ksh {rule.per_km_rate}</div>
                  )}
                </div>

                <div className="bg-secondary/50 rounded-xl p-4">
                  <div className="text-sm text-muted-foreground mb-1">Per Item</div>
                  {editingId === rule.id ? (
                    <Input
                      type="number"
                      value={editForm.per_item_rate || ''}
                      onChange={(e) => setEditForm({ ...editForm, per_item_rate: Number(e.target.value) })}
                      className="h-8"
                    />
                  ) : (
                    <div className="text-xl font-bold">Ksh {rule.per_item_rate}</div>
                  )}
                </div>

                <div className="bg-secondary/50 rounded-xl p-4">
                  <div className="text-sm text-muted-foreground mb-1">Min Order</div>
                  {editingId === rule.id ? (
                    <Input
                      type="number"
                      value={editForm.min_order_value || ''}
                      onChange={(e) => setEditForm({ ...editForm, min_order_value: Number(e.target.value) })}
                      className="h-8"
                    />
                  ) : (
                    <div className="text-xl font-bold">Ksh {rule.min_order_value}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {rules.length === 0 && (
          <div className="text-center py-12 bg-card rounded-2xl">
            <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No pricing rules found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingManagement;
