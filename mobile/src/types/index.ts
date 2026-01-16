export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: 'customer' | 'vendor' | 'rider' | 'admin';
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  vendorId: string;
  rating: number;
  reviews: number;
  inStock: boolean;
}

export interface Order {
  id: string;
  userId: string;
  vendorId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  deliveryAddress: string;
  estimatedDelivery?: string;
  riderId?: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'on_delivery'
  | 'delivered'
  | 'cancelled';

export interface Delivery {
  id: string;
  orderId: string;
  riderId: string;
  status: DeliveryStatus;
  pickupLocation: string;
  deliveryLocation: string;
  distance: number;
  estimatedTime: number;
  actualTime?: number;
  createdAt: string;
  completedAt?: string;
}

export type DeliveryStatus =
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'arrived'
  | 'delivered';

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  description: string;
  logo?: string;
  location: string;
  rating: number;
  reviews: number;
  verified: boolean;
  createdAt: string;
}

export interface Rider {
  id: string;
  userId: string;
  vehicleType: string;
  licensePlate: string;
  rating: number;
  completedDeliveries: number;
  earnings: number;
  status: 'active' | 'inactive' | 'on_delivery';
  lastLocation?: {
    latitude: number;
    longitude: number;
  };
}

export interface WalletTransaction {
  id: string;
  userId: string;
  amount: number;
  type: 'deposit' | 'withdrawal' | 'payment' | 'refund';
  status: 'pending' | 'completed' | 'failed';
  description: string;
  createdAt: string;
}
