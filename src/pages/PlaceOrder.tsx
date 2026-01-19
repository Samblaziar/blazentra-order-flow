import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CategoryCard } from '@/components/CategoryCard';
import { MpesaPayment } from '@/components/MpesaPayment';
import { ProductCard } from '@/components/ProductCard';
import { PricingCalculator } from '@/components/PricingCalculator';
import { PaymentMethodSelector } from '@/components/PaymentMethodSelector';
import { LoyaltyCard } from '@/components/LoyaltyCard';
import { PromoCodeInput } from '@/components/PromoCodeInput';
import { ServiceCategory, categoryLabels } from '@/types/order';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag, Store, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const categories: ServiceCategory[] = [
  'fast-food',
  'groceries',
  'clothes',
  'laundry',
  'delivery',
  'events',
  'shopping',
  'beauty',
  'electronics',
  'pharmacy',
  'home-garden',
  'sports',
];

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Vendor {
  id: string;
  business_name: string;
  location: string | null;
  categories: string[];
}

interface VendorProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  vendor_id: string;
  image_url: string | null;
  is_available: boolean;
}

const PlaceOrder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') as ServiceCategory | null;

  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(initialCategory);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [vendorProducts, setVendorProducts] = useState<VendorProduct[]>([]);
  
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    location: '',
    deliveryInstructions: '',
  });
  
  const [items, setItems] = useState<OrderItem[]>([{ name: '', quantity: 1, price: 0 }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{ id: string; orderNumber: string; totalAmount: number } | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'delivery'>('mpesa');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [depositPaid, setDepositPaid] = useState(false);
  const [depositOrder, setDepositOrder] = useState<{ id: string; orderNumber: string; depositAmount: number; totalAmount: number } | null>(null);
  const [isTrustedCustomer, setIsTrustedCustomer] = useState(false);
  const [trustedDepositPercentage, setTrustedDepositPercentage] = useState(70);

  useEffect(() => {
    if (selectedCategory) {
      loadVendors(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedVendor) {
      loadVendorProducts(selectedVendor.id);
    }
  }, [selectedVendor]);

  const loadVendors = async (category: ServiceCategory) => {
    // Load vendors with approved status or active
    const { data } = await supabase
      .from('vendors')
      .select('id, business_name, location, categories')
      .or('is_active.eq.true,approval_status.eq.approved');

    if (data) {
      // Filter vendors that have this category
      const filtered = data.filter(v => 
        v.categories && v.categories.includes(category)
      );
      setVendors(filtered);
    }
  };

  const loadVendorProducts = async (vendorId: string) => {
    const { data } = await supabase
      .from('vendor_products')
      .select('id, name, description, price, vendor_id, image_url, is_available')
      .eq('vendor_id', vendorId)
      .eq('is_available', true);

    if (data) {
      setVendorProducts(data);
    }
  };

  const handleCategorySelect = (category: ServiceCategory) => {
    setSelectedCategory(category);
    setSelectedVendor(null);
    setVendorProducts([]);
    setStep(2);
  };

  const handleVendorSelect = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setItems([{ name: '', quantity: 1, price: 0 }]);
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Check if customer is trusted when phone is entered
    if (name === 'phone' && value.length >= 9) {
      const phoneClean = value.replace(/\D/g, '');
      const { data } = await supabase
        .from('trusted_customers')
        .select('waive_deposit, deposit_percentage, is_trusted')
        .eq('phone', phoneClean)
        .eq('is_trusted', true)
        .maybeSingle();
      
      if (data) {
        setIsTrustedCustomer(true);
        if (data.waive_deposit) {
          setTrustedDepositPercentage(0);
          toast.success('Trusted customer: No deposit required!', { duration: 3000 });
        } else {
          setTrustedDepositPercentage(data.deposit_percentage);
          if (data.deposit_percentage < 70) {
            toast.success(`Trusted customer: Only ${data.deposit_percentage}% deposit required!`, { duration: 3000 });
          }
        }
      } else {
        setIsTrustedCustomer(false);
        setTrustedDepositPercentage(70);
      }
    }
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

  const addProductToOrder = (product: VendorProduct) => {
    const existingIndex = items.findIndex(item => item.name === product.name);
    if (existingIndex >= 0) {
      const newItems = [...items];
      newItems[existingIndex].quantity += 1;
      setItems(newItems);
    } else {
      const newItem = { name: product.name, quantity: 1, price: product.price };
      if (items.length === 1 && !items[0].name) {
        setItems([newItem]);
      } else {
        setItems([...items, newItem]);
      }
    }
    toast.success(`${product.name} added to order`);
  };

  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = itemsTotal + deliveryFee;
  const totalAmount = Math.max(0, subtotal - promoDiscount);
  const validItemCount = items.filter(item => item.name && item.price > 0).length;
  
  // Deposit calculation based on trusted status
  const effectiveDepositPercentage = isTrustedCustomer ? trustedDepositPercentage : 70;
  const depositAmount = Math.ceil(totalAmount * (effectiveDepositPercentage / 100));
  const remainingAmount = totalAmount - depositAmount;

  const handleApplyPromo = (discount: number, code: string) => {
    setPromoDiscount(discount);
    setAppliedPromoCode(code);
  };

  const handleRemovePromo = () => {
    setPromoDiscount(0);
    setAppliedPromoCode(null);
  };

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
      // For pay-on-delivery, check if deposit is required based on trusted status
      const isPayOnDelivery = paymentMethod === 'delivery';
      const needsDeposit = isPayOnDelivery && effectiveDepositPercentage > 0;
      const initialPaymentStatus = isPayOnDelivery 
        ? (needsDeposit ? 'deposit_required' : 'pending') 
        : 'pending';
      
      const { data: order, error } = await supabase
        .from('orders')
        .insert([{
          customer_name: formData.customerName,
          phone: formData.phone,
          location: formData.location,
          category: selectedCategory,
          items: JSON.parse(JSON.stringify(validItems)),
          delivery_instructions: formData.deliveryInstructions || null,
          total_amount: totalAmount,
          original_amount: subtotal,
          discount_amount: promoDiscount,
          delivery_fee: deliveryFee,
          promo_code: appliedPromoCode,
          vendor_id: selectedVendor?.id || null,
          status: 'pending',
          payment_status: initialPaymentStatus,
          payment_method: paymentMethod,
        }])
        .select('id, order_number, total_amount')
        .single();

      if (error) throw error;

      toast.success(`Order ${order.order_number} created!`);
      
      // Update or create loyalty points (1 point per Ksh 10)
      const pointsEarned = Math.floor(totalAmount / 10);
      try {
        const { data: existingLoyalty } = await supabase
          .from('customer_loyalty')
          .select('*')
          .eq('phone', formData.phone)
          .maybeSingle();

        if (existingLoyalty) {
          await supabase
            .from('customer_loyalty')
            .update({
              total_points: existingLoyalty.total_points + pointsEarned,
              total_orders: existingLoyalty.total_orders + 1,
              total_spent: existingLoyalty.total_spent + totalAmount,
              tier: (existingLoyalty.total_points + pointsEarned) >= 5000 ? 'platinum' :
                    (existingLoyalty.total_points + pointsEarned) >= 1500 ? 'gold' :
                    (existingLoyalty.total_points + pointsEarned) >= 500 ? 'silver' : 'bronze',
            })
            .eq('phone', formData.phone);
        } else {
          await supabase
            .from('customer_loyalty')
            .insert({
              phone: formData.phone,
              customer_name: formData.customerName,
              total_points: pointsEarned,
              total_orders: 1,
              total_spent: totalAmount,
              tier: 'bronze',
            });
        }
      } catch (loyaltyError) {
        console.error('Loyalty update error:', loyaltyError);
      }
      
      // Send SMS notification to customer
      try {
        const smsMessage = isPayOnDelivery 
          ? `Thank you for your order with BLAZENTRA! Order ${order.order_number}. Total: Ksh ${totalAmount}. A 70% deposit (Ksh ${depositAmount}) is required to proceed.`
          : `Thank you for your order with BLAZENTRA! Order ${order.order_number} has been placed. Total: Ksh ${totalAmount}. Complete payment to proceed.`;
        
        await supabase.functions.invoke('send-sms', {
          body: {
            to: formData.phone,
            message: smsMessage,
            orderId: order.id,
            type: 'order_confirmation',
          },
        });
        console.log('Order confirmation SMS sent');
      } catch (smsError) {
        console.error('Failed to send SMS:', smsError);
      }

      // Send notification to vendor if order is for a specific vendor
      if (selectedVendor) {
        try {
          await supabase
            .from('vendor_notifications')
            .insert({
              vendor_id: selectedVendor.id,
              title: 'New Order Received',
              message: `New order ${order.order_number} from ${formData.customerName}. Total: Ksh ${totalAmount}. Items: ${validItems.map(i => `${i.quantity}x ${i.name}`).join(', ')}`,
              type: 'order',
              order_id: order.id,
            });
          console.log('Vendor notification sent');
        } catch (notifyError) {
          console.error('Failed to send vendor notification:', notifyError);
        }
      }

      if (isPayOnDelivery && needsDeposit) {
        // Set up deposit payment flow
        setDepositOrder({
          id: order.id,
          orderNumber: order.order_number,
          depositAmount: depositAmount,
          totalAmount: order.total_amount,
        });
      } else if (isPayOnDelivery && !needsDeposit) {
        // Trusted customer with waived deposit - go directly to tracking
        toast.success('Trusted customer: No deposit required! Your order is confirmed.');
      }

      setCreatedOrder({
        id: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
      });
      setStep(3); // Go to payment step
    } catch (error: any) {
      console.error('Order error:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDepositComplete = () => {
    setDepositPaid(true);
    toast.success('Deposit paid! Your order will be processed.');
    // Update order status
    if (depositOrder) {
      supabase
        .from('orders')
        .update({ payment_status: 'deposit_paid' })
        .eq('id', depositOrder.id)
        .then(() => {
          console.log('Order status updated to deposit_paid');
        });
    }
  };

  const handlePaymentComplete = () => {
    if (createdOrder) {
      navigate(`/track?orderId=${createdOrder.orderNumber}`);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((s) => (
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
              {s < 3 && (
                <div
                  className={`w-16 sm:w-20 h-1 mx-2 rounded ${
                    step > s ? 'gradient-accent' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Labels */}
        <div className="flex justify-center gap-8 mb-8 text-xs sm:text-sm text-muted-foreground">
          <span className={step >= 1 ? 'text-accent font-medium' : ''}>Category</span>
          <span className={step >= 2 ? 'text-accent font-medium' : ''}>Details</span>
          <span className={step >= 3 ? 'text-accent font-medium' : ''}>Payment</span>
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

            {/* Vendor Selection */}
            {vendors.length > 0 && (
              <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
                <h2 className="font-bold text-lg flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 gradient-hero rounded-lg flex items-center justify-center">
                    <Store className="text-white w-4 h-4" />
                  </div>
                  Choose a Vendor (Optional)
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {vendors.map((vendor) => (
                    <button
                      key={vendor.id}
                      onClick={() => handleVendorSelect(vendor)}
                      className={`p-4 rounded-xl text-left transition-all ${
                        selectedVendor?.id === vendor.id
                          ? 'gradient-accent text-white'
                          : 'bg-secondary hover:bg-secondary/80'
                      }`}
                    >
                      <div className="font-bold">{vendor.business_name}</div>
                      {vendor.location && (
                        <div className={`text-sm ${selectedVendor?.id === vendor.id ? 'text-white/80' : 'text-muted-foreground'}`}>
                          {vendor.location}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Vendor Products with Images */}
            {selectedVendor && vendorProducts.length > 0 && (
              <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
                <h2 className="font-bold text-lg mb-4">Menu from {selectedVendor.business_name}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {vendorProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdd={() => addProductToOrder(product)}
                    />
                  ))}
                </div>
              </div>
            )}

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

                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="p-4 bg-secondary/50 rounded-xl space-y-3">
                      {/* Item Name */}
                      <div>
                        <label className="block text-sm font-medium mb-1">Item Name</label>
                        <Input
                          placeholder="e.g., Burger, Fries, etc."
                          value={item.name}
                          onChange={(e) => updateItem(index, 'name', e.target.value)}
                        />
                      </div>
                      
                      {/* Price Selection - Easy buttons */}
                      <div>
                        <label className="block text-sm font-medium mb-2">Price (Ksh)</label>
                        <div className="flex flex-wrap gap-2">
                          {[50, 100, 150, 200, 300, 500, 1000].map((price) => (
                            <button
                              key={price}
                              type="button"
                              onClick={() => updateItem(index, 'price', price)}
                              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                                item.price === price
                                  ? 'bg-accent text-white shadow-md'
                                  : 'bg-background hover:bg-muted border border-input'
                              }`}
                            >
                              {price}
                            </button>
                          ))}
                          <input
                            type="number"
                            placeholder="Other"
                            value={![50, 100, 150, 200, 300, 500, 1000].includes(item.price) && item.price > 0 ? item.price : ''}
                            onChange={(e) => updateItem(index, 'price', Number(e.target.value) || 0)}
                            className="w-20 px-3 py-2 rounded-lg text-sm font-semibold bg-background border border-input focus:ring-2 focus:ring-accent focus:outline-none"
                            min={0}
                          />
                        </div>
                        {item.price > 0 && (
                          <p className="text-sm text-accent font-medium mt-1">
                            Selected: Ksh {item.price.toLocaleString()}
                          </p>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Quantity</span>
                        <div className="flex items-center gap-3 bg-background rounded-xl px-3 py-2 border border-input">
                          <button
                            type="button"
                            onClick={() => updateItem(index, 'quantity', Math.max(1, item.quantity - 1))}
                            className="w-8 h-8 rounded-lg bg-muted hover:bg-accent hover:text-white flex items-center justify-center transition-all"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-bold text-lg">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateItem(index, 'quantity', item.quantity + 1)}
                            className="w-8 h-8 rounded-lg bg-muted hover:bg-accent hover:text-white flex items-center justify-center transition-all"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Item Subtotal */}
                      {item.price > 0 && item.name && (
                        <div className="flex justify-between items-center pt-2 border-t border-border">
                          <span className="text-muted-foreground text-sm">Subtotal</span>
                          <span className="font-bold text-accent">
                            Ksh {(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      )}
                      {/* Remove Button */}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="w-full py-2 text-destructive hover:bg-destructive/10 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove Item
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

              {/* Pricing Calculator */}
              <PricingCalculator
                category={selectedCategory}
                itemCount={validItemCount}
                itemsTotal={itemsTotal}
                onDeliveryFeeChange={setDeliveryFee}
              />

              {/* Promo Code */}
              <PromoCodeInput
                orderTotal={subtotal}
                onApplyPromo={handleApplyPromo}
                onRemovePromo={handleRemovePromo}
              />

              {/* Order Summary with Promo */}
              {promoDiscount > 0 && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>Ksh {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Promo Discount ({appliedPromoCode})</span>
                    <span>-Ksh {promoDiscount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>Total</span>
                    <span className="text-accent">Ksh {totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}

              {/* Payment Method Selection */}
              <PaymentMethodSelector
                selectedMethod={paymentMethod}
                onMethodChange={setPaymentMethod}
                totalAmount={totalAmount}
              />

              {/* Loyalty Card Preview */}
              {formData.phone && formData.phone.length >= 9 && (
                <LoyaltyCard phone={formData.phone} />
              )}

              {/* Submit Button */}
              <Button 
                type="submit" 
                variant="accent" 
                size="lg" 
                className="w-full h-14 text-lg font-bold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  'Placing Order...'
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    {paymentMethod === 'delivery' ? 'Place Order (Pay on Delivery)' : 'Continue to Payment'}
                    <span className="ml-2">Ksh {totalAmount.toLocaleString()}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 3 && createdOrder && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">
                {paymentMethod === 'delivery' 
                  ? (depositPaid ? 'Deposit Paid!' : 'Pay 70% Deposit') 
                  : 'Complete Payment'}
              </h1>
              <p className="text-muted-foreground">
                Order {createdOrder.orderNumber} - Total: Ksh {createdOrder.totalAmount.toLocaleString()}
              </p>
            </div>

            {paymentMethod === 'delivery' ? (
              depositPaid ? (
                <div className="bg-card rounded-2xl p-8 shadow-elevated text-center">
                  <CheckCircle className="w-20 h-20 text-accent mx-auto mb-4" />
                  <h2 className="text-2xl font-bold mb-2">Deposit Confirmed!</h2>
                  <p className="text-muted-foreground mb-4">
                    Your 70% deposit has been received. Your order is being processed.
                  </p>
                  <div className="bg-secondary/50 rounded-xl p-4 mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Deposit Paid:</span>
                      <span className="font-bold text-accent">Ksh {depositOrder?.depositAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Balance on Delivery:</span>
                      <span className="font-bold">Ksh {(depositOrder ? depositOrder.totalAmount - depositOrder.depositAmount : remainingAmount).toLocaleString()}</span>
                    </div>
                  </div>
                  <Button 
                    variant="accent" 
                    size="lg" 
                    onClick={handlePaymentComplete}
                    className="w-full"
                  >
                    Track My Order
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Deposit Info Card */}
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">💰</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-1">70% Deposit Required</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          For pay-on-delivery orders, a 70% deposit is required to confirm your order. The remaining 30% will be paid when your order is delivered.
                        </p>
                        <div className="bg-background rounded-xl p-4 space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Order Total:</span>
                            <span className="font-medium">Ksh {createdOrder.totalAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-accent">
                            <span className="font-medium">Deposit (70%):</span>
                            <span className="font-bold text-lg">Ksh {depositAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="text-muted-foreground">Pay on Delivery:</span>
                            <span className="font-medium">Ksh {remainingAmount.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* M-Pesa Payment for Deposit */}
                  <MpesaPayment
                    orderId={createdOrder.id}
                    orderNumber={createdOrder.orderNumber}
                    amount={depositAmount}
                    phone={formData.phone}
                    onPaymentComplete={handleDepositComplete}
                  />
                </div>
              )
            ) : (
              <MpesaPayment
                orderId={createdOrder.id}
                orderNumber={createdOrder.orderNumber}
                amount={createdOrder.totalAmount}
                phone={formData.phone}
                onPaymentComplete={handlePaymentComplete}
              />
            )}

            <div className="mt-6 text-center">
              <button
                onClick={handlePaymentComplete}
                className="text-sm text-muted-foreground hover:text-accent"
              >
                {depositPaid ? 'Go to home →' : (paymentMethod === 'delivery' ? 'Skip deposit (order may be delayed) →' : 'Skip payment for now →')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaceOrder;