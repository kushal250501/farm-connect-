export type UserRole = "farmer" | "buyer";

export type ProductCategory =
  | "fruit"
  | "vegetables"
  | "drinks";

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "fruit", label: "Fruits" },
  { value: "vegetables", label: "Vegetables" },
  { value: "drinks", label: "Healthy Drinks" },
];

export type OrderStatus = "pending" | "paid" | "fulfilled" | "cancelled";
export type FulfillmentType = "pickup" | "delivery";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface Producer {
  id: string;
  profile_id: string;
  farm_name: string;
  bio: string | null;
  address: string;
  town: string;
  lat: number;
  lng: number;
  photo_url: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  producer_id: string;
  name: string;
  description: string | null;
  category: ProductCategory;
  price_cents: number;
  unit: string;
  stock_quantity: number;
  photo_url: string | null;
  is_seasonal: boolean;
  is_local_specialty: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithProducer extends Product {
  producer: Producer;
}

export interface Order {
  id: string;
  buyer_id: string;
  status: OrderStatus;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  total_cents: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  producer_id: string;
  quantity: number;
  unit_price_cents: number;
  fulfillment_type: FulfillmentType;
  fulfillment_notes: string | null;
  fulfilled_at: string | null;
  created_at: string;
}

export type StockMovementReason =
  | "manual_adjustment"
  | "sale"
  | "restock"
  | "cancellation_restock";

export interface StockMovement {
  id: string;
  product_id: string;
  producer_id: string;
  change: number;
  reason: StockMovementReason;
  note: string | null;
  created_at: string;
}

export interface CartLine {
  product_id: string;
  producer_id: string;
  name: string;
  unit: string;
  price_cents: number;
  photo_url: string | null;
  quantity: number;
  producer_name: string;
}
