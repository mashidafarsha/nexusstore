# Product Requirements Document: NexusStore (MERN Stack)

## 1. Project Overview
NexusStore is a high-performance, full-stack e-commerce application built on the MERN (MongoDB, Express, React, Node.js) stack. The goal is to provide a seamless, mobile-first shopping experience with advanced features like AI-driven search and AR product visualization.

## 2. Technical Stack
* **Frontend**: React.js, Tailwind CSS, Redux Toolkit (State Management)
* **Backend**: Node.js, Express.js
* **Database**: MongoDB (NoSQL)
* **Authentication**: JWT (JSON Web Tokens) with HTTP-only Cookies
* **File Storage**: Cloudinary (for product images/AR models)
* **Payments**: Stripe API integration

## 3. Page Structure & Component Mapping

### A. Customer-Facing Pages (Frontend - Users)
* **Authentication Pages**
  * Login Page (`/login`) with role-based redirection (User/Vendor/Admin).
  * Register Page (`/register`) for new user and vendor sign-ups.
  * Password Reset (`/forgot-password`) for account recovery.
* **Home Page (/)**
  * Hero section with featured categories.4
  * Product carousels (Trending, New Arrivals).
  * Newsletter subscription footer.
* **Product Listing Page (PLP) (`/shop`)**
  * Sidebar filters (Category, Price Range, Rating).
  * Search bar with debounced input.
  * Product grid with "Quick Add to Cart" buttons.
* **Product Details Page (PDP) (`/product/:id`)**
  * High-resolution image gallery.
  * "View in AR" button (WebXR integration).
  * Customer reviews and star ratings.
  * Stock availability indicator.
* **Cart Page (`/cart`)**
  * List of added items with quantity selectors.
  * Subtotal, Tax, and Shipping calculations.
  * Promotional code input.
* **Checkout Page (`/checkout`)**
  * Shipping address form.
  * Payment method selection (Stripe/Digital Wallets).
  * Order summary sidebar.
* **User Profile/Dashboard (`/profile`)**
  * Order history with status tracking (Processing, Shipped, Delivered).
  * Saved addresses and payment methods.
  * Account setting (Email, Password change).

### B. Vendor-Facing Pages (Internal)
* **Vendor Dashboard (`/vendor/dashboard`)**
  * KPI cards (My Sales, Pending Orders, Low Stock Alerts).
  * Revenue charts for vendor's specific products.
* **Vendor Product Management (`/vendor/products`)**
  * CRUD interface for vendor's own products.
  * Inventory management.
* **Vendor Order Management (`/vendor/orders`)**
  * View orders containing vendor's products.
  * Status toggle (Update shipping/delivery status for their products).

### C. Admin-Facing Pages (Internal)
* **Admin Dashboard (`/admin/dashboard`)**
  * Platform-wide KPI cards (Total Platform Revenue, Total Users, Total Vendors).
* **User & Vendor Management (`/admin/users`)**
  * Approve or reject vendor accounts.
  * Manage user roles and permissions (Ban/Suspend).
* **Global Product Management (`/admin/products`)**
  * View, moderate, or remove any products on the platform.
* **Global Order Management (`/admin/orders`)**
  * List of all system orders.
  * Status toggle (Update shipping/delivery status).

## 4. Database Schema (MongoDB)

### Users Collection
```json
{
  "name": "String",
  "email": "String (Unique)",
  "password": "String (Hashed)",
  "role": "String (Enum: ['User', 'Vendor', 'Admin'])",
  "vendorDetails": {
    "storeName": "String",
    "isApproved": "Boolean"
  },
  "addresses": [{ "street": "String", "city": "String", "zip": "Number" }]
}
```

### Products Collection
```json
{
  "name": "String",
  "vendor": "ObjectId (Ref: User)",
  "description": "String",
  "price": "Number",
  "category": "String",
  "countInStock": "Number",
  "imageUrl": "String",
  "arModelUrl": "String",
  "reviews": [{ "user": "ObjectId", "rating": "Number", "comment": "String" }]
}
```

### Orders Collection
```json
{
  "user": "ObjectId",
  "orderItems": [{ "product": "ObjectId", "qty": "Number" }],
  "paymentMethod": "String",
  "totalPrice": "Number",
  "isPaid": "Boolean",
  "status": "String (Enum: ['Pending', 'Shipped', 'Delivered'])"
}
```

## 5. API Endpoints (Backend)

| Method | Endpoint              | Description                      | Access  |
| ------ | --------------------- | -------------------------------- | ------- |
| GET    | `/api/products`       | Fetch all products               | Public  |
| GET    | `/api/products/:id`   | Fetch single product details     | Public  |
| POST   | `/api/users/login`    | Auth user & get token            | Public  |
| POST   | `/api/users/register` | Register new user/vendor         | Public  |
| POST   | `/api/orders`         | Create new order                 | Private |
| GET    | `/api/vendor/products`| Get vendor's products            | Vendor  |
| POST   | `/api/vendor/products`| Create new product               | Vendor  |
| GET    | `/api/vendor/orders`  | Get vendor's active orders       | Vendor  |
| GET    | `/api/admin/users`    | Manage all users & vendors       | Admin   |
| GET    | `/api/admin/orders`   | Get all global platform orders   | Admin   |

## 6. Success Metrics
* Lighthouse Performance Score: > 90
* Checkout Completion Rate: > 40%
* Average Page Load Time: < 2 seconds
