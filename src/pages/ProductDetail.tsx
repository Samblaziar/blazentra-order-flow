import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { categoryLabels, ServiceCategory } from '@/types/order';
import { 
  ArrowLeft, Star, ShoppingCart, Heart, Store, Package, 
  Plus, Minus, Share2, MessageSquare, CheckCircle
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
    description: string | null;
  };
}

interface Review {
  id: string;
  rating: number;
  review_text: string | null;
  customer_name: string | null;
  created_at: string;
}

interface RelatedProduct {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  category: string;
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem: addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (id) loadProduct(id);
  }, [id]);

  const loadProduct = async (productId: string) => {
    setLoading(true);
    const [productRes, reviewsRes] = await Promise.all([
      supabase
        .from('vendor_products')
        .select('*, vendor:vendors(business_name, location, description)')
        .eq('id', productId)
        .single(),
      supabase
        .from('customer_reviews')
        .select('id, rating, review_text, customer_name, created_at')
        .eq('product_id', productId)
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    if (productRes.data) {
      const p = productRes.data as unknown as Product;
      setProduct(p);

      // Load related products
      const { data: related } = await supabase
        .from('vendor_products')
        .select('id, name, price, image_url, category')
        .eq('category', p.category)
        .neq('id', productId)
        .eq('is_available', true)
        .limit(4);
      if (related) setRelatedProducts(related);
    }

    if (reviewsRes.data) setReviews(reviewsRes.data as Review[]);
    setLoading(false);
  };

  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        vendor_id: product.vendor_id,
        vendor_name: product.vendor?.business_name,
        category: product.category,
      });
    }
    toast.success(`${quantity}x ${product.name} added to cart`);
  };

  const handleShare = async () => {
    if (navigator.share && product) {
      await navigator.share({ title: product.name, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Package className="w-20 h-20 text-muted-foreground" />
        <h2 className="text-xl font-bold">Product not found</h2>
        <Button onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Back Nav */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => product && toggleWishlist({
                id: product.id, name: product.name, price: product.price,
                image_url: product.image_url, vendor_id: product.vendor_id,
                vendor_name: product.vendor?.business_name, category: product.category,
              })}
            >
              <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'text-red-500 fill-red-500' : ''}`} />
            </Button>
            <Link to="/cart">
              <Button variant="outline" size="icon">
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="aspect-square rounded-2xl overflow-hidden bg-secondary relative">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImageLoaded(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-24 h-24 text-muted-foreground/30" />
              </div>
            )}
            {!product.is_available && (
              <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                <Badge variant="destructive" className="text-lg px-4 py-2">Out of Stock</Badge>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-3">
                {categoryLabels[product.category as ServiceCategory] || product.category}
              </Badge>
              <h1 className="text-3xl font-extrabold mb-2">{product.name}</h1>
              
              {/* Rating */}
              {reviews.length > 0 && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${s <= avgRating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30'}`} />
                    ))}
                  </div>
                  <span className="font-medium">{avgRating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({reviews.length} reviews)</span>
                </div>
              )}

              {/* Price */}
              <p className="text-4xl font-extrabold text-accent">
                Ksh {product.price.toLocaleString()}
              </p>
            </div>

            {/* Vendor */}
            {product.vendor && (
              <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Store className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">{product.vendor.business_name}</p>
                  {product.vendor.location && (
                    <p className="text-sm text-muted-foreground">{product.vendor.location}</p>
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Availability */}
            <div className="flex items-center gap-2">
              <CheckCircle className={`w-5 h-5 ${product.is_available ? 'text-green-500' : 'text-destructive'}`} />
              <span className={product.is_available ? 'text-green-600 font-medium' : 'text-destructive font-medium'}>
                {product.is_available ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {/* Quantity & Add to Cart */}
            {product.is_available && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-medium">Quantity:</span>
                  <div className="flex items-center gap-2 bg-secondary rounded-xl p-1">
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(quantity + 1)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <span className="text-muted-foreground">
                    Total: <span className="font-bold text-foreground">Ksh {(product.price * quantity).toLocaleString()}</span>
                  </span>
                </div>

                <Button
                  variant="accent"
                  size="lg"
                  className="w-full h-14 text-lg font-bold"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-6 h-6 mr-2" />
                  Add to Cart — Ksh {(product.price * quantity).toLocaleString()}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        {reviews.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-bold">Customer Reviews ({reviews.length})</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map(review => (
                <div key={review.id} className="bg-card rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30'}`} />
                      ))}
                    </div>
                  </div>
                  {review.review_text && (
                    <p className="text-muted-foreground mb-3">"{review.review_text}"</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{review.customer_name || 'Customer'}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 mb-8">
            <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map(rp => (
                <Link
                  key={rp.id}
                  to={`/product/${rp.id}`}
                  className="bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group"
                >
                  <div className="aspect-square bg-secondary overflow-hidden">
                    {rp.image_url ? (
                      <img src={rp.image_url} alt={rp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-10 h-10 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-1">{rp.name}</h3>
                    <p className="font-bold text-accent">Ksh {rp.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
