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
  Plus, Minus, Share2, MessageSquare, CheckCircle,
  MapPin, Truck, Shield, ChevronLeft, ChevronRight, X, ZoomIn, Headphones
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
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');

  // Build a simple gallery from the single image_url (extendable later)
  const galleryImages = product?.image_url ? [product.image_url] : [];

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
      const { data: related } = await supabase
        .from('vendor_products')
        .select('id, name, price, image_url, category')
        .eq('category', p.category)
        .neq('id', productId)
        .eq('is_available', true)
        .limit(6);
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
        id: product.id, name: product.name, price: product.price,
        image_url: product.image_url, vendor_id: product.vendor_id,
        vendor_name: product.vendor?.business_name, category: product.category,
      });
    }
    toast.success(`${quantity}× ${product.name} added to cart`);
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
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-medium">Loading product…</p>
        </div>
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

  const ratingBars = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => Math.floor(r.rating) === star).length,
  }));

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sticky top nav ── */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-2 font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <p className="font-semibold text-sm line-clamp-1 hidden sm:block max-w-xs">{product.name}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleShare} title="Share">
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              variant="outline" size="icon"
              onClick={() => product && toggleWishlist({
                id: product.id, name: product.name, price: product.price,
                image_url: product.image_url, vendor_id: product.vendor_id,
                vendor_name: product.vendor?.business_name, category: product.category,
              })}
              title={isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart className={`w-4 h-4 transition-colors ${isInWishlist(product.id) ? 'text-red-500 fill-red-500' : ''}`} />
            </Button>
            <Link to="/cart">
              <Button variant="outline" size="icon" title="Cart">
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/marketplace" className="hover:text-foreground">Marketplace</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">{product.name}</span>
        </nav>

        {/* Main Product Block */}
        <div className="grid lg:grid-cols-2 gap-10 mb-16">

          {/* ── Image Panel ── */}
          <div className="space-y-3">
            {/* Main image */}
            <div
              className="relative aspect-square rounded-3xl overflow-hidden bg-secondary cursor-zoom-in group shadow-xl"
              onClick={() => product.image_url && setLightboxOpen(true)}
            >
              {product.image_url ? (
                <>
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                    onLoad={() => setImageLoaded(true)}
                  />
                  {/* Zoom hint */}
                  <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" /> Tap to zoom
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-24 h-24 text-muted-foreground/20" />
                </div>
              )}
              {!product.is_available && (
                <div className="absolute inset-0 bg-background/75 flex items-center justify-center">
                  <Badge variant="destructive" className="text-base px-5 py-2.5">Out of Stock</Badge>
                </div>
              )}
              {/* Category badge */}
              <Badge className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white border-0">
                {categoryLabels[product.category as ServiceCategory] || product.category}
              </Badge>
            </div>

            {/* Delivery promise strip — BLAZENTRA differentiator */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { icon: Truck, label: 'Fast Delivery', sub: '~30min' },
                { icon: Shield, label: 'Quality Protected', sub: 'Insulated bags' },
                { icon: CheckCircle, label: 'Verified Rider', sub: 'Background checked' },
                { icon: Headphones, label: 'Human Support', sub: 'Real people' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center gap-1 bg-secondary/50 border border-border/50 rounded-2xl py-3 px-2 text-center hover:border-accent/30 transition-colors">
                  <Icon className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-bold text-foreground leading-tight">{label}</span>
                  <span className="text-[9px] text-muted-foreground">{sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Info Panel ── */}
          <div className="space-y-6">
            {/* Title & Rating */}
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-3">{product.name}</h1>

              {reviews.length > 0 ? (
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${s <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} />
                    ))}
                  </div>
                  <span className="font-bold">{avgRating.toFixed(1)}</span>
                  <span className="text-muted-foreground text-sm">({reviews.length} reviews)</span>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mb-4">No reviews yet — be the first!</p>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-extrabold text-accent">Ksh {product.price.toLocaleString()}</span>
              </div>
            </div>

            {/* Availability */}
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${product.is_available ? 'bg-green-500 animate-pulse-soft' : 'bg-destructive'}`} />
              <span className={`font-semibold text-sm ${product.is_available ? 'text-green-600' : 'text-destructive'}`}>
                {product.is_available ? 'In Stock — Ready to Order' : 'Currently Out of Stock'}
              </span>
            </div>

            {/* Vendor Card */}
            {product.vendor && (
              <div className="flex items-start gap-4 p-4 bg-secondary/40 border border-border rounded-2xl">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Store className="w-6 h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold">{product.vendor.business_name}</p>
                  {product.vendor.location && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {product.vendor.location}
                    </p>
                  )}
                  {product.vendor.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{product.vendor.description}</p>
                  )}
                </div>
              </div>
            )}

            {/* Quantity & CTA */}
            {product.is_available && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-sm text-muted-foreground">Quantity</span>
                  <div className="flex items-center bg-secondary rounded-2xl p-1 gap-1">
                    <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-10 text-center font-extrabold text-lg">{quantity}</span>
                    <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl" onClick={() => setQuantity(quantity + 1)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Total: <span className="font-extrabold text-foreground text-base">Ksh {(product.price * quantity).toLocaleString()}</span>
                  </span>
                </div>

                <Button
                  className="w-full h-14 text-base font-extrabold gap-3 bg-accent hover:bg-accent/90 text-white shadow-xl shadow-accent/25 rounded-2xl"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart — Ksh {(product.price * quantity).toLocaleString()}
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 font-bold rounded-2xl gap-2"
                  onClick={() => {
                    handleAddToCart();
                    navigate('/cart');
                  }}
                >
                  Buy Now
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* ── Tabs: Description / Reviews ── */}
        <div className="mb-16">
          <div className="flex border-b border-border mb-6">
            {(['description', 'reviews'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-bold text-sm capitalize transition-all border-b-2 -mb-px ${
                  activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab === 'reviews' ? `Reviews (${reviews.length})` : tab}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="max-w-2xl">
              {product.description ? (
                <p className="text-muted-foreground leading-relaxed text-base">{product.description}</p>
              ) : (
                <p className="text-muted-foreground italic">No description available for this product.</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              {reviews.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-14 h-14 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">No reviews yet for this product.</p>
                </div>
              ) : (
                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Rating summary */}
                  <div className="bg-card border border-border rounded-3xl p-6 flex flex-col items-center text-center h-fit">
                    <p className="text-6xl font-extrabold text-accent mb-1">{avgRating.toFixed(1)}</p>
                    <div className="flex mb-2">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} />
                      ))}
                    </div>
                    <p className="text-muted-foreground text-sm mb-5">{reviews.length} reviews</p>
                    <div className="w-full space-y-2">
                      {ratingBars.map(({ star, count }) => (
                        <div key={star} className="flex items-center gap-2 text-xs">
                          <span className="w-4 text-right">{star}</span>
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                          <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-yellow-400 rounded-full transition-all"
                              style={{ width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : '0%' }}
                            />
                          </div>
                          <span className="w-4 text-muted-foreground">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review cards */}
                  <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
                    {reviews.map(review => (
                      <div key={review.id} className="bg-card border border-border rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {review.review_text && (
                          <p className="text-muted-foreground text-sm mb-3 line-clamp-4">"{review.review_text}"</p>
                        )}
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-accent/15 rounded-full flex items-center justify-center text-accent font-bold text-xs">
                        {(review.customer_name || 'C')[0].toUpperCase()}
                          </div>
                          <span className="font-semibold text-sm">{review.customer_name || 'Anonymous'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold">You May Also Like</h2>
              <Link to="/marketplace" className="text-accent text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                See More <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {relatedProducts.map(rp => (
                <Link
                  key={rp.id}
                  to={`/product/${rp.id}`}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:border-accent/30 transition-all duration-300"
                >
                  <div className="aspect-square overflow-hidden bg-secondary">
                    {rp.image_url ? (
                      <img
                        src={rp.image_url}
                        alt={rp.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-xs line-clamp-2 mb-1 group-hover:text-accent transition-colors">{rp.name}</h3>
                    <p className="font-extrabold text-accent text-sm">Ksh {rp.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── Lightbox ── */}
      {lightboxOpen && product.image_url && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            onClick={() => setLightboxOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.image_url}
            alt={product.name}
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
          <div className="absolute bottom-6 left-0 right-0 text-center text-white/70 text-sm">
            {product.name}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
