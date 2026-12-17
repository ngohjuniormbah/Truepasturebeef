export type ProductCategory =
  | 'Steaks'
  | 'Ground & Burgers'
  | 'Roasts & Brisket'
  | 'Pasture Boxes'
  | 'Pasture Chicken';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'CashApp' | 'Apple Pay' | 'Zelle' | 'Chime';

export type InquiryTopic =
  | 'Order Support'
  | 'Wholesale & Restaurants'
  | 'Ranch Sourcing'
  | 'Custom Butcher Box';

export type InquiryStatus = 'new' | 'reviewed' | 'resolved';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  cutType: string;
  weightOz: number;
  weightLabel: string;
  priceCents: number;
  stock: number;
  agingDays: number;
  ranchOrigin: string;
  shortDescription: string;
  description: string;
  cookingGuide: string;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
}

export interface ProductInput {
  slug: string;
  name: string;
  category: ProductCategory;
  cutType: string;
  weightOz: number;
  weightLabel: string;
  priceCents: number;
  stock: number;
  agingDays: number;
  ranchOrigin: string;
  shortDescription: string;
  description: string;
  cookingGuide: string;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderLineItem {
  pricingMode?: 'quote';
  productId: string;
  name: string;
  weightLabel: string;
  priceCents: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  zipCode: string;
  deliveryNotes: string;
  items: OrderLineItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: InquiryTopic;
  message: string;
  status: InquiryStatus;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  quote: string;
  status?: 'draft' | 'published';
}

export interface ReviewInput {
  author: string;
  rating: number;
  quote: string;
  status?: 'draft' | 'published';
}
