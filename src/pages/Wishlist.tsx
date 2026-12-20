import { useNavigate } from 'react-router-dom';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { 
  Heart, Trash2, ArrowLeft, ShoppingCart, Package 
} from 'lucide-react';
import blazentraLogo from '@/assets/logo';

const Wishlist = () => {
  const navigate = useNavigate();
  const { items, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();

  const handleAddToCart = (item: typeof items[0]) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image_url: item.image_url,
      vendor_id: item.vendor_id,
      vendor_name: item.vendor_name,
      category: item.category,
    });
  };

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <img src={blazentraLogo} alt="BLAZENTRA" className="h-10 w-10 rounded-lg" />
            <div>
              <h1 className="text-2xl font-bold">My Wishlist</h1>
              <p className="text-sm text-muted-foreground">{items.length} items</p>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl shadow-elevated">
            <Heart className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">Save items you love for later</p>
            <Button variant="accent" onClick={() => navigate('/marketplace')}>
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-card rounded-xl p-4 shadow-sm flex gap-4">
                {/* Image */}
                <div className="w-24 h-24 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                  {item.image_url ? (
                    <img 
                      src={item.image_url} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-10 h-10 text-muted-foreground" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold">{item.name}</h3>
                  {item.vendor_name && (
                    <p className="text-sm text-muted-foreground">{item.vendor_name}</p>
                  )}
                  <p className="text-accent font-bold text-lg mt-1">
                    Ksh {item.price.toLocaleString()}
                  </p>
                  
                  <div className="flex gap-2 mt-3">
                    <Button 
                      size="sm" 
                      variant="accent"
                      onClick={() => handleAddToCart(item)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-1" />
                      Add to Cart
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-destructive"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
