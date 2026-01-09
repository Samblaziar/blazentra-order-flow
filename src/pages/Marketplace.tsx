import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, Star, ShoppingCart, Store, Package, 
  Filter, Grid3X3, List, Heart, MessageSquare 
} from 'lucide-react';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  category: string;
  vendor_id: string;
  vendor?: {
    business_name: string;
    location: string | null;
  };
}

interface Review {
  id: string;
  product_id: string;
  rating: number;
  review_text: string;
  customer_name: string;
  created_at: string;
}

const Marketplace = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showOutOfStock, setShowOutOfStock] = useState(false);

  const categories = ['all', 'fast-food', 'groceries', 'clothes', 'laundry', 'delivery', 'events', 'shopping'];

  useEffect(() => {
    loadProducts();
    loadReviews();
  }, []);

  const loadProducts = async () => {
    // Load products - RLS now allows public viewing
    const { data, error } = await supabase
      .from('vendor_products')
      .select(`
        *,
        vendor:vendors(business_name, location)
      `)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading products:', error);
    } else {
      setProducts((data || []) as unknown as Product[]);
    }
    setLoading(false);
  };

  const loadReviews = async () => {
    const { data } = await supabase
      .from('customer_reviews')
      .select('*')
      .eq('is_approved', true);

    if (data) {
      setReviews(data as Review[]);
    }
  };

  const getProductRating = (productId: string) => {
    const productReviews = reviews.filter(r => r.product_id === productId);
    if (productReviews.length === 0) return null;
    const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    return { average: avg, count: productReviews.length };
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesStock = showOutOfStock || product.is_available;
    return matchesSearch && matchesCategory && matchesStock;
  });

  const handleAddToOrder = (product: Product) => {
    if (!product.is_available) {
      toast.error('This item is currently out of stock');
      return;
    }
    navigate(`/order?category=${product.category}&product=${product.id}`);
    toast.success(`${product.name} - Go to order page to complete purchase`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-accent mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">BLAZENTRA Marketplace</h1>
          <p className="text-muted-foreground">Discover products from our verified vendors</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-card rounded-2xl p-4 shadow-elevated mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={showOutOfStock ? "default" : "outline"}
                size="sm"
                onClick={() => setShowOutOfStock(!showOutOfStock)}
              >
                <Package className="w-4 h-4 mr-1" />
                {showOutOfStock ? 'Showing All' : 'In Stock Only'}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              >
                {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className="whitespace-nowrap"
              >
                {cat === 'all' ? 'All Categories' : cat.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Button>
            ))}
          </div>
        </div>

        {/* Products Grid/List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Products Found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4' 
            : 'space-y-4'}>
            {filteredProducts.map((product) => {
              const rating = getProductRating(product.id);
              
              return viewMode === 'grid' ? (
                <div key={product.id} className="bg-card rounded-xl overflow-hidden shadow-elevated hover:shadow-elevated-lg transition-all group">
                  {/* Product Image */}
                  <div className="aspect-square relative bg-secondary">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    {!product.is_available && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Badge variant="destructive" className="text-sm">Out of Stock</Badge>
                      </div>
                    )}
                    <button className="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Heart className="w-4 h-4 text-muted-foreground hover:text-red-500" />
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                    </div>
                    
                    {product.vendor && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Store className="w-3 h-3" />
                        {product.vendor.business_name}
                      </p>
                    )}

                    {rating && (
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-medium">{rating.average.toFixed(1)}</span>
                        <span className="text-xs text-muted-foreground">({rating.count})</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-lg text-accent">Ksh {product.price.toLocaleString()}</span>
                      <Button 
                        size="sm" 
                        onClick={() => handleAddToOrder(product)}
                        disabled={!product.is_available}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                // List View
                <div key={product.id} className="bg-card rounded-xl p-4 shadow-elevated flex gap-4">
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        {product.vendor && (
                          <p className="text-sm text-muted-foreground">{product.vendor.business_name}</p>
                        )}
                      </div>
                      <Badge variant={product.is_available ? "default" : "destructive"}>
                        {product.is_available ? 'In Stock' : 'Out of Stock'}
                      </Badge>
                    </div>
                    {product.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{product.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-xl text-accent">Ksh {product.price.toLocaleString()}</span>
                      <Button onClick={() => handleAddToOrder(product)} disabled={!product.is_available}>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Order Now
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Customer Reviews Section */}
        {reviews.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-accent" />
              Customer Reviews
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.slice(0, 6).map((review) => (
                <div key={review.id} className="bg-card rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{review.customer_name || 'Anonymous'}</span>
                  </div>
                  {review.review_text && (
                    <p className="text-sm text-muted-foreground">{review.review_text}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;