import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CategoryCard } from '@/components/CategoryCard';
import { ServiceCategory, categoryLabels } from '@/types/order';
import { createOrder } from '@/lib/orderStore';
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

const categories: ServiceCategory[] = [
  'fast-food',
  'groceries',
  'clothes',
  'laundry',
  'delivery',
  'events',
  'shopping',
];

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

const PlaceOrder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') as ServiceCategory | null;

  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(initialCategory);
  
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    location: '',
    deliveryInstructions: '',
  });
  
  const [items, setItems] = useState<OrderItem[]>([{ name: '', quantity: 1, price: 0 }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCategorySelect = (category: ServiceCategory) => {
    setSelectedCategory(category);
    setStep(2);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addItem = () => {
    setItems([...items, { name: '', quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCategory) {
      toast.error('Please select a category');
      return;
    }

    if (!formData.customerName || !formData.phone || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    const validItems = items.filter(item => item.name && item.price > 0);
    if (validItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    setIsSubmitting(true);

    try {
      const order = createOrder({
        customerName: formData.customerName,
        phone: formData.phone,
        location: formData.location,
        category: selectedCategory,
        items: validItems,
        deliveryInstructions: formData.deliveryInstructions || undefined,
      });

      toast.success(`Order ${order.id} placed successfully!`);
      navigate(`/track?orderId=${order.id}`);
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                  step >= s
                    ? 'gradient-accent text-white glow-green'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {s}
              </div>
              {s < 2 && (
                <div
                  className={`w-20 h-1 mx-2 rounded ${
                    step > s ? 'gradient-accent' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Category Selection */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">What do you need?</h1>
              <p className="text-muted-foreground">Select a service category to get started</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {categories.map((category) => (
                <CategoryCard
                  key={category}
                  category={category}
                  onClick={() => handleCategorySelect(category)}
                  selected={selectedCategory === category}
                />
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Order Details */}
        {step === 2 && selectedCategory && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <button
                onClick={() => setStep(1)}
                className="text-sm text-muted-foreground hover:text-accent mb-2 inline-flex items-center gap-1"
              >
                ← Back to categories
              </button>
              <h1 className="text-3xl font-bold mb-2">Complete Your Order</h1>
              <p className="text-muted-foreground">
                {categoryLabels[selectedCategory]} delivery
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Details */}
              <div className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <div className="w-8 h-8 gradient-hero rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">1</span>
                  </div>
                  Your Details
                </h2>
                
                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Full Name *</label>
                    <Input
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Phone Number *</label>
                    <Input
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="07XXXXXXXX"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Delivery Location *</label>
                    <Input
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Westlands, Nairobi"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <div className="w-8 h-8 gradient-hero rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">2</span>
                  </div>
                  Order Items
                </h2>

                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="flex gap-2 items-start p-3 bg-secondary/50 rounded-xl">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Item name"
                          value={item.name}
                          onChange={(e) => updateItem(index, 'name', e.target.value)}
                          className="col-span-2 sm:col-span-1"
                        />
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Price (Ksh)"
                            value={item.price || ''}
                            onChange={(e) => updateItem(index, 'price', Number(e.target.value))}
                            min={0}
                          />
                          <div className="flex items-center gap-1 bg-background rounded-lg px-2">
                            <button
                              type="button"
                              onClick={() => updateItem(index, 'quantity', Math.max(1, item.quantity - 1))}
                              className="p-1 hover:bg-muted rounded"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateItem(index, 'quantity', item.quantity + 1)}
                              className="p-1 hover:bg-muted rounded"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-2 text-destructive hover:bg-destructive/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <Button type="button" variant="outline" onClick={addItem} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Another Item
                </Button>
              </div>

              {/* Delivery Instructions */}
              <div className="bg-card rounded-2xl p-6 shadow-elevated space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <div className="w-8 h-8 gradient-hero rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">3</span>
                  </div>
                  Delivery Instructions (Optional)
                </h2>
                
                <Textarea
                  name="deliveryInstructions"
                  value={formData.deliveryInstructions}
                  onChange={handleInputChange}
                  placeholder="e.g., Call when near the gate, Leave with security..."
                  rows={3}
                />
              </div>

              {/* Order Summary */}
              <div className="bg-accent/5 border-2 border-accent/20 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-lg">Order Total</span>
                  <span className="text-2xl font-bold text-accent">Ksh {totalAmount}</span>
                </div>
                
                <Button 
                  type="submit" 
                  variant="accent" 
                  size="lg" 
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    'Placing Order...'
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      Place Order
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaceOrder;
