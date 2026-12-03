# FarmConnect — System Architecture & Design Documentation

## 1. Project Overview & Problem Statement
**FarmConnect** is a direct-to-consumer digital agro-marketplace designed to bridge the gap between rural farmers/producers and local consumers, travelers, and businesses. Traditional agricultural supply chains suffer from long distributor chains, delayed payments, and lack of inventory visibility. FarmConnect provides:
- Direct farm-to-table transactions with transparent pricing.
- Real-time stock tracking with concurrency control.
- Geospatial farm mapping for local discovery and rural tourism.
- Secure payment processing via Stripe with automatic webhook confirmation.

---

## 2. System Architecture Diagram

```
+-------------------------------------------------------------------+
|                        Client Layer                               |
|   (Next.js 16 App Router + React 19 + Tailwind CSS + Zustand)     |
+-------------------------------------------------------------------+
         |                                           |
         | HTTPS API / Server Actions                | Webhooks & CDN
         v                                           v
+-------------------------------+       +---------------------------+
|      Next.js Server Layer     |       |    External Services      |
|  - Route Handlers (/api/*)    | <---> |  - Stripe Payments        |
|  - Server-Side Rendering (SSR)|       |  - Google Maps API        |
|  - Auth Middleware & Session  |       |  - Resend Email Service   |
+-------------------------------+       +---------------------------+
         |
         | Direct / RLS Enforced Queries
         v
+-------------------------------------------------------------------+
|                  Supabase (BaaS) & PostgreSQL                     |
|  - Tables: profiles, producers, products, orders, order_items     |
|  - Storage: product-photos Bucket                                 |
|  - PostgreSQL Functions & Triggers (Atomic Stock Adjustments)     |
|  - Row Level Security (RLS) Policies                              |
+-------------------------------------------------------------------+
```

---

## 3. Technology Stack Justification

| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Fullstack Framework** | **Next.js 16 (App Router)** | Modern SSR/SSG capabilities, fast Turbopack bundler, and unified API routes. |
| **Frontend Library** | **React 19** | Component-driven declarative UI with concurrent rendering and hooks. |
| **Language** | **TypeScript 5** | Strong static typing to prevent runtime errors and ensure reliable data modeling. |
| **Styling** | **Tailwind CSS v4** | Utility-first styling for fast, responsive, and maintainable UI design. |
| **Database & Auth** | **PostgreSQL (Supabase)** | Relational data integrity, ACID compliance, Row Level Security, and OAuth/Auth. |
| **Client State** | **Zustand** | Lightweight, boilerplate-free state management for cart persistence. |
| **Validation** | **Zod & React Hook Form** | Strict type-safe schema validation on both client forms and server endpoints. |
| **Payments** | **Stripe API** | Industry standard secure payment gateway with webhook callbacks. |
| **Geospatial** | **Google Maps API** | Accurate geolocation rendering and interactive map pins for farm locations. |

---

## 4. Key Functional Modules

### A. Producer Portal & Inventory Management
- Producers register their farm with location coordinates and description.
- Stock items are managed with categories, pricing, unit quantities, and uploaded photos.
- Real-time inventory audit logs (`stock_movements`) track all increments and decrements.

### B. Consumer Marketplace & Cart
- Filter products by category, seasonality, or search term.
- Persistent client-side cart allows multi-item checkout across producers.
- Responsive mobile and desktop layout.

### C. Geospatial Farm Discovery
- Interactive map plots producer coordinates on an interactive canvas.
- Users can browse nearby farms, see active products, and plan farm visits.

### D. Secure Checkout & Fulfillment
- Checkout initiates a Stripe session.
- Secure webhook listener (`/api/stripe/webhook`) verifies transaction signatures and triggers database orders and stock decrements atomically.

---

## 5. Security & Data Integrity
1. **Row Level Security (RLS)**: PostgreSQL policies ensure producers can only modify their own products and view orders assigned to them.
2. **Environment Isolation**: Secret API keys (`STRIPE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are kept strictly server-side and never exposed to the client.
3. **Database Triggers**: Automatic user profile creation on authentication signup ensures relational integrity.
