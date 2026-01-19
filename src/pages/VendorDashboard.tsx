import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/ImageUpload';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Package, ShoppingBag, LogOut, Save, Image, Clock, Home, AlertCircle, Bell } from 'lucide-react';
import { categoryLabels, ServiceCategory } from '@/types/order';
import blazentraLogo from '@/assets/blazentra-logo.png';

interface VendorProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

interface Vendor {
  id: string;
  business_name: string;
  phone: string;
  email: string | null;
  location: string | null;
  description: string | null;
  categories: string[];
  is_active: boolean;
  approval_status: string;
}

interface VendorNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

const VendorDashboard = () => {
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<VendorNotification[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'notifications' | 'settings'>('products');
  const [isLoading, setIsLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<VendorProduct | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'fast-food' as ServiceCategory,
    image_url: '' as string | null,
  });

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate('/auth');
      return;
    }

    // Check if user is vendor
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id);

    const isVendor = roles?.some(r => r.role === 'vendor');
    const isAdmin = roles?.some(r => r.role === 'admin');

    // If admin, redirect to admin dashboard
    if (isAdmin && !isVendor) {
      navigate('/admin');
      return;
    }

    if (!isVendor) {
      navigate('/');
      return;
    }

    // Get vendor profile
    const { data: vendorData, error: vendorError } = await supabase
      .from('vendors')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (vendorError) {
      console.error('Error fetching vendor:', vendorError);
    }

    if (vendorData) {
      // Check approval status - show appropriate message
      if (vendorData.approval_status === 'pending') {
        setVendor(vendorData);
        setIsLoading(false);
        // Don't sign out - let them see pending status
        return;
      }
      
      if (vendorData.approval_status === 'rejected') {
        toast.error('Your vendor application was rejected. Please contact support.');
        await supabase.auth.signOut();
        navigate('/');
        return;
      }
      
      setVendor(vendorData);
      loadProducts(vendorData.id);
      loadOrders(vendorData.id);
      loadNotifications(vendorData.id);
      
      // Subscribe to realtime notifications
      const channel = supabase
        .channel('vendor-notifications')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'vendor_notifications' },
          () => loadNotifications(vendorData.id)
        )
        .subscribe();
    } else {
      toast.error('Vendor profile not found. Please register as a vendor.');
      navigate('/vendor/register');
      return;
    }

    setIsLoading(false);
  };

  const loadProducts = async (vendorId: string) => {
    const { data } = await supabase
      .from('vendor_products')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });

    if (data) setProducts(data);
  };

  const loadOrders = async (vendorId: string) => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });

    if (data) setOrders(data);
  };

  const loadNotifications = async (vendorId: string) => {
    const { data, error } = await supabase
      .from('vendor_notifications')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setNotifications(data as VendorNotification[]);
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    await supabase
      .from('vendor_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId);
    
    if (vendor) {
      loadNotifications(vendor.id);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!vendor) return;

    const productData = {
      vendor_id: vendor.id,
      name: productForm.name,
      description: productForm.description || null,
      price: parseFloat(productForm.price),
      category: productForm.category,
      image_url: productForm.image_url || null,
      is_available: true,
    };

    if (editingProduct) {
      const { error } = await supabase
        .from('vendor_products')
        .update(productData)
        .eq('id', editingProduct.id);

      if (error) {
        toast.error('Failed to update product');
      } else {
        toast.success('Product updated!');
        loadProducts(vendor.id);
      }
    } else {
      const { error } = await supabase
        .from('vendor_products')
        .insert(productData);

      if (error) {
        toast.error('Failed to add product');
      } else {
        toast.success('Product added!');
        loadProducts(vendor.id);
      }
    }

    setShowProductForm(false);
    setEditingProduct(null);
    setProductForm({ name: '', description: '', price: '', category: 'fast-food', image_url: null });
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!vendor) return;

    const { error } = await supabase
      .from('vendor_products')
      .delete()
      .eq('id', productId);

    if (error) {
      toast.error('Failed to delete product');
    } else {
      toast.success('Product deleted');
      loadProducts(vendor.id);
    }
  };

  const handleEditProduct = (product: VendorProduct) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category as ServiceCategory,
      image_url: product.image_url,
    });
    setShowProductForm(true);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    if (!vendor) return;

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      toast.error('Failed to update order');
    } else {
      toast.success('Order status updated');
      loadOrders(vendor.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Show pending approval screen
  if (vendor?.approval_status === 'pending') {
    return (
      <div className="min-h-screen bg-secondary/30 flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl p-8 shadow-elevated max-w-md w-full text-center">
          <div className="w-20 h-20 gradient-hero rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Pending Approval</h1>
          <p className="text-muted-foreground mb-6">
            Thank you for registering, <strong>{vendor.business_name}</strong>! Your vendor account is currently under review. We'll notify you once approved.
          </p>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Status: Awaiting Admin Review</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/')} className="flex-1">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
            <Button variant="outline" onClick={handleLogout} className="flex-1">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero text-white py-6 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={blazentraLogo} alt="BLAZENTRA" className="h-10" />
            <div>
              <h1 className="font-bold text-lg">{vendor?.business_name}</h1>
              <p className="text-sm opacity-80">Vendor Dashboard</p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="text-white hover:bg-white/10">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            {(['products', 'orders', 'notifications', 'analytics', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  if (tab === 'analytics') {
                    navigate('/vendor/analytics');
                  } else {
                    setActiveTab(tab as 'products' | 'orders' | 'notifications' | 'settings');
                  }
                }}
                className={`px-4 py-3 font-medium capitalize transition-colors border-b-2 -mb-px flex items-center gap-1 ${
                  activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
                {tab === 'notifications' && notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Your Products</h2>
              <Button
                variant="accent"
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({ name: '', description: '', price: '', category: 'fast-food', image_url: null });
                  setShowProductForm(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </div>

            {showProductForm && (
              <div className="bg-card rounded-2xl p-6 shadow-elevated">
                <h3 className="font-bold mb-4">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleProductSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Product Name</label>
                      <Input
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g., Chapati"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Price (Ksh)</label>
                      <Input
                        type="number"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        placeholder="50"
                        required
                        min={0}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Category</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value as ServiceCategory })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3"
                    >
                      {Object.entries(categoryLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Description</label>
                    <Textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Brief description of your product..."
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 flex items-center gap-2">
                      <Image className="w-4 h-4" />
                      Product Image
                    </label>
                    <ImageUpload
                      currentImage={productForm.image_url}
                      onUpload={(url) => setProductForm({ ...productForm, image_url: url })}
                      onRemove={() => setProductForm({ ...productForm, image_url: null })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" variant="accent">
                      <Save className="w-4 h-4 mr-2" />
                      {editingProduct ? 'Update' : 'Add'} Product
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowProductForm(false);
                        setEditingProduct(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {products.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl">
                <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No products yet. Add your first product!</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="bg-card rounded-xl overflow-hidden shadow-card">
                    {/* Product Image */}
                    <div className="h-32 bg-secondary relative">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-10 h-10 text-muted-foreground/30" />
                        </div>
                      )}
                      {!product.is_available && (
                        <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                          <span className="text-xs font-medium text-muted-foreground">Unavailable</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold">{product.name}</h3>
                        <span className="text-accent font-bold">Ksh {product.price}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {product.description || 'No description'}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-secondary px-2 py-1 rounded-full">
                          {categoryLabels[product.category as ServiceCategory] || product.category}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="p-2 hover:bg-secondary rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 hover:bg-destructive/10 text-destructive rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Your Orders</h2>
            
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl">
                <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No orders yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="bg-card rounded-xl p-4 shadow-card">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold">{order.order_number}</h3>
                        <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                      </div>
                      <span className="text-accent font-bold">Ksh {order.total_amount}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {['pending', 'preparing', 'ready', 'delivered'].map((status) => (
                        <button
                          key={status}
                          onClick={() => updateOrderStatus(order.id, status)}
                          className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-all ${
                            order.status === status
                              ? 'gradient-accent text-white'
                              : 'bg-secondary hover:bg-secondary/80'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </h2>
            
            {notifications.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl">
                <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No notifications yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id}
                    onClick={() => markNotificationRead(notification.id)}
                    className={`bg-card rounded-xl p-4 shadow-card cursor-pointer transition-all ${
                      !notification.is_read ? 'border-l-4 border-accent' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        notification.type === 'order' ? 'bg-green-100 text-green-600' :
                        notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {notification.type === 'order' ? <ShoppingBag className="w-5 h-5" /> :
                         notification.type === 'warning' ? <AlertCircle className="w-5 h-5" /> :
                         <Bell className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{notification.title}</p>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                      {!notification.is_read && (
                        <div className="w-2 h-2 bg-accent rounded-full" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && vendor && (
          <div className="max-w-lg">
            <h2 className="text-xl font-bold mb-6">Business Settings</h2>
            <div className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Business Name</label>
                <Input value={vendor.business_name} disabled />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Phone</label>
                <Input value={vendor.phone} disabled />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <Input value={vendor.email || ''} disabled />
              </div>
              <p className="text-sm text-muted-foreground">
                Contact admin to update your business details.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;