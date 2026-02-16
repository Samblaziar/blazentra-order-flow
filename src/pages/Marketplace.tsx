import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { categoryLabels, categoryIcons, ServiceCategory } from '@/types/order';
import { 
  Search, Star, ShoppingCart, Store, Package, 
  Grid3X3, List, Heart, MessageSquare,
  Flame, TrendingUp, Percent, ChevronRight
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
  created_at: string;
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

interface CategoryImage {
  category: string;
  image_url: string;
  description: string | null;
}

const Marketplace = () => {
  const navigate = useNavigate();
  const { addItem: addToCart, getItemCount } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [categoryImages, setCategoryImages] = useState<CategoryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = ['all', ...Object.keys(categoryLabels)] as const;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Load all data in parallel
    const [productsResult, reviewsResult, categoryImagesResult] = await Promise.all([
      supabase
        .from('vendor_products')
        .select(`*, vendor:vendors(business_name, location)`)
        .eq('is_available', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('customer_reviews')
        .select('*')
        .eq('is_approved', true),
      supabase
        .from('category_images')
        .select('category, image_url, description'),
    ]);

    if (productsResult.data) {
      setProducts(productsResult.data as unknown as Product[]);
    }
    if (reviewsResult.data) {
      setReviews(reviewsResult.data as Review[]);
    }
    if (categoryImagesResult.data) {
      setCategoryImages(categoryImagesResult.data);
    }
    setLoading(false);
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
    return matchesSearch && matchesCategory && product.is_available;
  });

  // Featured products (newest with good ratings or random selection)
  const featuredProducts = products.slice(0, 4);
  
  // Hot deals (simulated - in production you'd have a deals table)
  const hotDeals = products.slice(0, 6);

  const handleAddToCart = (product: Product) => {
    if (!product.is_available) {
      toast.error('This item is currently out of stock');
      return;
    }
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      vendor_id: product.vendor_id,
      vendor_name: product.vendor?.business_name,
      category: product.category,
    });
  };

  const handleToggleWishlist = (product: Product) => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      vendor_id: product.vendor_id,
      vendor_name: product.vendor?.business_name,
      category: product.category,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-primary via-primary/90 to-accent overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="container mx-auto px-4 py-12 relative">
          <div className="max-w-2xl">
            <Badge className="bg-white/20 text-white mb-4 hover:bg-white/30">
              <Flame className="w-3 h-3 mr-1" />
              Hot Deals Available!
            </Badge>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
              Shop Everything You Need
            </h1>
            <p className="text-white/80 text-lg mb-6">
              From local vendors to your doorstep. Fast delivery across Nairobi.
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search for products, vendors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg bg-white border-0 shadow-lg"
              />
            </div>
          </div>

          {/* Cart & Wishlist Floating Buttons */}
          <div className="absolute top-4 right-4 flex gap-2">
            <Link to="/wishlist">
              <Button variant="secondary" size="icon" className="relative">
                <Heart className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/cart">
              <Button variant="secondary" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {getItemCount() > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center">
                    {getItemCount()}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-full ${
                  selectedCategory === cat ? 'bg-accent hover:bg-accent/90' : ''
                }`}
              >
                {cat !== 'all' && <span className="mr-1">{categoryIcons[cat as ServiceCategory]}</span>}
                {cat === 'all' ? 'All' : categoryLabels[cat as ServiceCategory]}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Featured Section */}
        {selectedCategory === 'all' && featuredProducts.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold">Featured Products</h2>
              </div>
              <Button variant="ghost" className="text-accent">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  rating={getProductRating(product.id)}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={isInWishlist(product.id)}
                  featured
                />
              ))}
            </div>
          </section>
        )}

        {/* Hot Deals */}
        {selectedCategory === 'all' && hotDeals.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Flame className="w-6 h-6 text-orange-500" />
                <h2 className="text-2xl font-bold">Hot Deals</h2>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-2xl p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {hotDeals.map((product) => (
                  <div 
                    key={product.id}
                    className="bg-card rounded-xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    onClick={() => handleAddToCart(product)}
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-secondary mb-2 relative">
                      {product.image_url ? (
                        <img 
                          src={product.image_url} 
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                      <Badge className="absolute top-2 left-2 bg-red-500 text-white text-xs">
                        <Percent className="w-3 h-3 mr-0.5" />
                        Deal
                      </Badge>
                    </div>
                    <p className="font-medium text-sm line-clamp-1">{product.name}</p>
                    <p className="font-bold text-accent">Ksh {product.price.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Category Banners */}
        {selectedCategory === 'all' && categoryImages.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categoryImages.slice(0, 4).map((cat) => (
                <div
                  key={cat.category}
                  onClick={() => setSelectedCategory(cat.category)}
                  className="relative rounded-2xl overflow-hidden cursor-pointer group h-40"
                >
                  <img 
                    src={cat.image_url} 
                    alt={cat.category}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white font-bold text-lg capitalize">
                      {cat.category.replace('-', ' ')}
                    </p>
                    {cat.description && (
                      <p className="text-white/70 text-sm line-clamp-1">{cat.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* View Mode Toggle */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground">
            {filteredProducts.length} products found
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            >
              {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Products Grid/List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl">
            <Package className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Products Found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
            <Button onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}>
              Clear Filters
            </Button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                rating={getProductRating(product.id)}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                isWishlisted={isInWishlist(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => (
              <ProductListItem 
                key={product.id} 
                product={product} 
                rating={getProductRating(product.id)}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                isWishlisted={isInWishlist(product.id)}
              />
            ))}
          </div>
        )}

        {/* Customer Reviews */}
        {reviews.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-bold">What Customers Say</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.slice(0, 6).map((review) => (
                <div key={review.id} className="bg-card rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                  </div>
                  {review.review_text && (
                    <p className="text-muted-foreground mb-3 line-clamp-3">"{review.review_text}"</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{review.customer_name || 'Happy Customer'}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

// Product Card Component
const ProductCard = ({ 
  product, 
  rating, 
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  featured = false
}: { 
  product: Product; 
  rating: { average: number; count: number } | null;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  featured?: boolean;
}) => {
  return (
    <Link to={`/product/${product.id}`} className={`bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group ${featured ? 'ring-2 ring-accent/20' : ''}`}>
      {/* Product Image */}
      <div className="aspect-square relative bg-secondary overflow-hidden">
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
        
        {!product.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="destructive">Out of Stock</Badge>
          </div>
        )}
        
        {/* Wishlist Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
          className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-all"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
        </button>
        
        {/* Quick Add Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="absolute bottom-2 right-2 w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity text-white hover:bg-accent/90"
        >
          <ShoppingCart className="w-5 h-5" />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-3">
        <div className="mb-1">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-accent transition-colors">
            {product.name}
          </h3>
        </div>
        
        {product.vendor && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
            <Store className="w-3 h-3" />
            {product.vendor.business_name}
          </p>
        )}

        {rating && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
            <span className="text-xs font-medium">{rating.average.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({rating.count})</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="font-bold text-lg text-accent">
            Ksh {product.price.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
};

// Product List Item Component
const ProductListItem = ({ 
  product, 
  rating, 
  onAddToCart,
  onToggleWishlist,
  isWishlisted
}: { 
  product: Product; 
  rating: { average: number; count: number } | null;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
}) => {
  return (
    <Link to={`/product/${product.id}`} className="bg-card rounded-xl p-4 shadow-sm flex gap-4 hover:shadow-md transition-all">
      <div className="w-28 h-28 rounded-lg overflow-hidden bg-secondary flex-shrink-0 relative">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-10 h-10 text-muted-foreground" />
          </div>
        )}
        <button 
          onClick={() => onToggleWishlist(product)}
          className="absolute top-1 right-1 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center"
        >
          <Heart className={`w-3 h-3 ${isWishlisted ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
        </button>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold line-clamp-1">{product.name}</h3>
            {product.vendor && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Store className="w-3 h-3" />
                {product.vendor.business_name}
              </p>
            )}
          </div>
          <Badge variant={product.is_available ? "default" : "destructive"} className="flex-shrink-0">
            {product.is_available ? 'In Stock' : 'Out'}
          </Badge>
        </div>
        
        {product.description && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{product.description}</p>
        )}
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-3">
            <span className="font-bold text-xl text-accent">Ksh {product.price.toLocaleString()}</span>
            {rating && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-sm">{rating.average.toFixed(1)} ({rating.count})</span>
              </div>
            )}
          </div>
          <Button onClick={() => onAddToCart(product)} disabled={!product.is_available}>
            <ShoppingCart className="w-4 h-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default Marketplace;
