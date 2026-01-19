import { Order, OrderStatus, ServiceCategory } from '@/types/order';

// Simple in-memory store for demo purposes
// In production, this would be replaced with Supabase/database calls
let orders: Order[] = [
  {
    id: 'BZ-1023',
    customerName: 'John Doe',
    phone: '0712345678',
    location: 'Juja, Kiambu',
    category: 'fast-food',
    items: [
      { name: 'Chapati', quantity: 4, price: 20 },
      { name: 'Blended Juice', quantity: 2, price: 80 },
      { name: 'Ugali Fish (Medium)', quantity: 1, price: 300 },
    ],
    deliveryInstructions: 'Call when near the gate',
    status: 'preparing',
    totalAmount: 580,
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date(),
  },
  {
    id: 'BZ-1024',
    customerName: 'Jane Smith',
    phone: '0723456789',
    location: 'Westlands, Nairobi',
    category: 'groceries',
    items: [
      { name: 'Milk (2L)', quantity: 2, price: 120 },
      { name: 'Bread', quantity: 1, price: 55 },
      { name: 'Eggs (Tray)', quantity: 1, price: 380 },
    ],
    status: 'pending',
    totalAmount: 675,
    createdAt: new Date(Date.now() - 1800000),
    updatedAt: new Date(),
  },
  {
    id: 'BZ-1025',
    customerName: 'Peter Kamau',
    phone: '0734567890',
    location: 'Kilimani, Nairobi',
    category: 'laundry',
    items: [
      { name: 'Shirts (5 pcs)', quantity: 1, price: 250 },
      { name: 'Trousers (3 pcs)', quantity: 1, price: 300 },
    ],
    deliveryInstructions: 'Leave with security',
    status: 'onway',
    totalAmount: 550,
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(),
  },
];

let orderCounter = 1026;

export function generateOrderId(): string {
  return `BZ-${orderCounter++}`;
}

export function getAllOrders(): Order[] {
  return [...orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getOrderById(id: string): Order | undefined {
  return orders.find(order => order.id === id);
}

export function getOrderByPhone(phone: string): Order[] {
  const normalizedPhone = phone.replace(/\s+/g, '');
  return orders.filter(order => 
    order.phone.replace(/\s+/g, '').includes(normalizedPhone)
  );
}

export function createOrder(data: {
  customerName: string;
  phone: string;
  location: string;
  category: ServiceCategory;
  items: { name: string; quantity: number; price: number }[];
  deliveryInstructions?: string;
}): Order {
  const totalAmount = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  const order: Order = {
    id: generateOrderId(),
    customerName: data.customerName,
    phone: data.phone,
    location: data.location,
    category: data.category,
    items: data.items,
    deliveryInstructions: data.deliveryInstructions,
    status: 'pending',
    totalAmount,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  orders.push(order);
  return order;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    order.updatedAt = new Date();
  }
  return order;
}
