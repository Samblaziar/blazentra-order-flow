import { useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { 
  ShoppingCart, Trash2, Plus, Minus, ArrowLeft, 
  ShoppingBag, Package 
} from 'lucide-react';
import blazentraLogo from '@/assets/logo';

const Cart = () => {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, getTotal, clearCart, getItemCount } = useCart();

  const handleCheckout = () => {
    if (items.length === 0) return;
    
    // Navigate to order page with cart items
    const firstCategory = items[0]?.category || 'shopping';
    navigate(`/order?category=${firstCategory}&fromCart=true`);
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
              <h1 className="text-2xl font-bold">Shopping Cart</h1>
              <p className="text-sm text-muted-foreground">{getItemCount()} items</p>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl shadow-elevated">
            <ShoppingCart className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">Add items from the marketplace to get started</p>
            <Button variant="accent" onClick={() => navigate('/marketplace')}>
              <ShoppingBag className="w-4 h-4 mr-2" />
              Browse Products
            </Button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="bg-card rounded-xl p-4 shadow-sm flex gap-4">
                  {/* Image */}
                  <div className="w-20 h-20 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{item.name}</h3>
                    {item.vendor_name && (
                      <p className="text-sm text-muted-foreground">{item.vendor_name}</p>
                    )}
                    <p className="text-accent font-bold mt-1">Ksh {item.price.toLocaleString()}</p>
                    
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1 bg-secondary rounded-lg px-2 py-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-muted rounded"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-muted rounded"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        Subtotal: Ksh {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg self-start"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
              <div className="flex justify-between text-lg">
                <span className="text-muted-foreground">Subtotal ({getItemCount()} items)</span>
                <span className="font-bold">Ksh {getTotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Delivery fee</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="border-t pt-4 flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-accent">Ksh {getTotal().toLocaleString()}</span>
              </div>

              <Button 
                variant="accent" 
                size="lg" 
                className="w-full"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </Button>

              <Button 
                variant="outline" 
                className="w-full text-destructive"
                onClick={clearCart}
              >
                Clear Cart
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
