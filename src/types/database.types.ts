// Hand-written to match supabase/schema.sql.
// Once you have a live Supabase project, you can regenerate this with:
//   npx supabase gen types typescript --project-id <your-project-ref> > src/types/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: "farmer" | "buyer";
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role: "farmer" | "buyer";
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: "farmer" | "buyer";
          created_at?: string;
        };
        Relationships: [];
      };
      producers: {
        Row: {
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
        };
        Insert: {
          id?: string;
          profile_id: string;
          farm_name: string;
          bio?: string | null;
          address: string;
          town?: string;
          lat: number;
          lng: number;
          photo_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          farm_name?: string;
          bio?: string | null;
          address?: string;
          town?: string;
          lat?: number;
          lng?: number;
          photo_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          producer_id: string;
          name: string;
          description: string | null;
          category: string;
          price_cents: number;
          unit: string;
          stock_quantity: number;
          photo_url: string | null;
          is_seasonal: boolean;
          is_local_specialty: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          producer_id: string;
          name: string;
          description?: string | null;
          category: string;
          price_cents: number;
          unit: string;
          stock_quantity?: number;
          photo_url?: string | null;
          is_seasonal?: boolean;
          is_local_specialty?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          producer_id?: string;
          name?: string;
          description?: string | null;
          category?: string;
          price_cents?: number;
          unit?: string;
          stock_quantity?: number;
          photo_url?: string | null;
          is_seasonal?: boolean;
          is_local_specialty?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_producer_id_fkey";
            columns: ["producer_id"];
            isOneToOne: false;
            referencedRelation: "producers";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          buyer_id: string;
          status: string;
          stripe_checkout_session_id: string | null;
          stripe_payment_intent_id: string | null;
          total_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          buyer_id: string;
          status?: string;
          stripe_checkout_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          total_cents: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          buyer_id?: string;
          status?: string;
          stripe_checkout_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          total_cents?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          producer_id: string;
          quantity: number;
          unit_price_cents: number;
          fulfillment_type: string;
          fulfillment_notes: string | null;
          fulfilled_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          producer_id: string;
          quantity: number;
          unit_price_cents: number;
          fulfillment_type: string;
          fulfillment_notes?: string | null;
          fulfilled_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          producer_id?: string;
          quantity?: number;
          unit_price_cents?: number;
          fulfillment_type?: string;
          fulfillment_notes?: string | null;
          fulfilled_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_producer_id_fkey";
            columns: ["producer_id"];
            isOneToOne: false;
            referencedRelation: "producers";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_movements: {
        Row: {
          id: string;
          product_id: string;
          producer_id: string;
          change: number;
          reason: "manual_adjustment" | "sale" | "restock" | "cancellation_restock";
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          producer_id: string;
          change: number;
          reason: "manual_adjustment" | "sale" | "restock" | "cancellation_restock";
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          producer_id?: string;
          change?: number;
          reason?: "manual_adjustment" | "sale" | "restock" | "cancellation_restock";
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_movements_producer_id_fkey";
            columns: ["producer_id"];
            isOneToOne: false;
            referencedRelation: "producers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      decrement_stock: {
        Args: { p_product_id: string; p_qty: number };
        Returns: void;
      };
      increment_stock: {
        Args: { p_product_id: string; p_qty: number; p_reason?: string };
        Returns: void;
      };
      adjust_stock: {
        Args: { p_product_id: string; p_delta: number; p_reason?: string };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
