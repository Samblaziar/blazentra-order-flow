export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'onway' | 'delivered';

export type ServiceCategory = 
  | 'fast-food' 
  | 'clothes' 
  | 'groceries' 
  | 'laundry' 
  | 'delivery' 
  | 'events' 
  | 'shopping'
  | 'beauty'
  | 'electronics'
  | 'pharmacy'
  | 'home-garden'
  | 'sports';

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  location: string;
  category: ServiceCategory;
  items: OrderItem[];
  deliveryInstructions?: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  preparing: 'Preparing',
  ready: 'Ready',
  onway: 'On the Way',
  delivered: 'Delivered',
};

export const categoryLabels: Record<ServiceCategory, string> = {
  'fast-food': 'Fast Food',
  'clothes': 'Fashion & Clothes',
  'groceries': 'Groceries',
  'laundry': 'Laundry',
  'delivery': 'Delivery',
  'events': 'Event Planning',
  'shopping': 'Door-to-Door Shopping',
  'beauty': 'Beauty & Personal Care',
  'electronics': 'Electronics & Gadgets',
  'pharmacy': 'Pharmacy & Health',
  'home-garden': 'Home & Garden',
  'sports': 'Sports & Fitness',
};

export const categoryIcons: Record<ServiceCategory, string> = {
  'fast-food': '🍔',
  'clothes': '👗',
  'groceries': '🛒',
  'laundry': '🧺',
  'delivery': '📦',
  'events': '🎉',
  'shopping': '🛍️',
  'beauty': '💄',
  'electronics': '📱',
  'pharmacy': '💊',
  'home-garden': '🏡',
  'sports': '⚽',
};
