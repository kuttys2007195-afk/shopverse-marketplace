# 🛒 ShopVerse - Premium Peer-to-Peer E-Commerce & Marketplace Platform

![ShopVerse Banner](https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200&auto=format&fit=crop&q=80)

**ShopVerse** is a full-stack, production-ready peer-to-peer (P2P) e-commerce marketplace platform built with React.js, Bootstrap 5, Node.js, Express.js, MySQL / SQLite, Sequelize ORM, JWT Authentication, Socket.io real-time communications, Cloudinary image management, and Axios.

---

## 🌟 Key Features

### 🛍️ Buyer Features
- **Browse & Filter Products**: Real-time keyword search, price range filtering (in **Indian Rupees ₹**), category filtering, item condition (`New`/`Used`), and location/state filtering.
- **Product Details & Media**: High-definition image preview modal, seller verification badges, item specifications, and customer reviews.
- **Wishlist System**: One-click heart toggle, real-time wishlist state synchronization, and personal wishlist management.
- **Price Offers & Negotiations**: Submit custom price offers to sellers, receive counter-offers, accept or decline price offers in real-time.
- **Real-Time Instant Messaging**: Embedded chat interface for direct buyer-to-seller inquiries powered by Socket.io.
- **Buyer Dashboard**: Monitor orders, track active price negotiations, view saved wishlist items, and manage profile settings.

### 🏪 Seller Features
- **Product Management**: List new items with multi-image URLs, title, description, category, location, and price in **Indian Rupees (₹)**.
- **Edit & Delete Listings**: Update product details, change item status (`Published`, `Draft`, `Sold`), or remove listings.
- **Seller Dashboard**: Real-time metric analytics (Total Listings, Active Items, Drafts, Total Earnings in ₹, Pending Offers, Total Orders, Product Views, Sold Items).
- **Merchant Verification**: Apply for ShopVerse Merchant Verification by submitting ID proof and business details.

### 🛡️ Admin Moderation Features
- **Admin Dashboard**: System-wide statistics, user role distribution, inventory metrics, and recent activity feeds.
- **User & Merchant Management**: Manage users across roles (`Buyer`, `Seller`, `Admin`), toggle verification badges, and promote/demote user roles.
- **Content & Product Moderation**: Inspect reported items, moderate counterfeit or inappropriate listings, and manage global product categories.
- **Review Moderation**: Monitor customer feedback and manage product reviews.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React.js 19 (Vite, Code-Splitting, `React.lazy`, `Suspense`) |
| **UI Framework & Styling** | Bootstrap 5, React-Bootstrap, React-Icons, Custom CSS Design System |
| **State & Context** | React Context API (`AuthContext`, `SocketContext`), Custom Hooks (`useAuth`, `useSocket`) |
| **HTTP Client** | Axios (JWT Interceptor, Global Base URL) |
| **Backend Framework** | Node.js, Express.js (REST API, Modular Routing) |
| **Database & ORM** | MySQL 8.0, Sequelize ORM (SQLite In-Memory Automatic Fallback) |
| **Real-Time Communication** | Socket.io (`receive_message`, `new_offer`, `offer_status_update`, `new_notification`) |
| **Security & Auth** | JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Role Guards (`protect`, `authorize`) |
| **Media Management** | Cloudinary API / Multer Upload Middleware |

---

## 📁 Project Folder Structure

```
ShopVerse/
├── .env.example                 # Root Vite environment sample
├── package.json                 # Frontend dependencies & scripts
├── vite.config.js               # Vite bundler configuration
├── README.md                    # Documentation & setup guide
├── src/
│   ├── api/                     # Axios API service instances
│   │   ├── adminApi.js
│   │   ├── buyerApi.js
│   │   ├── categoryApi.js
│   │   ├── chatApi.js
│   │   ├── notificationApi.js
│   │   ├── offerApi.js
│   │   ├── productApi.js
│   │   ├── reportApi.js
│   │   ├── reviewApi.js
│   │   ├── sellerApi.js
│   │   └── verificationApi.js
│   ├── assets/                  # Static media & icons
│   ├── components/              # Reusable UI components
│   │   ├── Footer.jsx
│   │   ├── FormInput.jsx
│   │   ├── Navigation.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductDetailModal.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/                 # Application Context Providers
│   │   ├── AuthContext.jsx
│   │   └── SocketContext.jsx
│   ├── hooks/                   # Custom Hooks
│   │   ├── useAuth.js
│   │   └── useSocket.js
│   ├── layouts/                 # Main Application Layout
│   │   └── MainLayout.jsx
│   ├── pages/                   # Application Page Views
│   │   ├── AddProduct.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminReports.jsx
│   │   ├── AdminVerification.jsx
│   │   ├── BuyerDashboard.jsx
│   │   ├── Categories.jsx
│   │   ├── Dashboard.jsx
│   │   ├── EditProduct.jsx
│   │   ├── Home.jsx
│   │   ├── LandingPage.jsx
│   │   ├── Login.jsx
│   │   ├── Messages.jsx
│   │   ├── MyOffers.jsx
│   │   ├── MyReviews.jsx
│   │   ├── NotFound.jsx
│   │   ├── NotificationsPage.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Products.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── ReportProduct.jsx
│   │   └── SellerVerification.jsx
│   ├── services/                # Re-exported Service Helpers
│   └── utils/                   # Currency (₹) & Date formatters
└── backend/
    ├── .env.example             # Backend environment sample
    ├── package.json             # Backend dependencies
    ├── server.js                # Express & Socket.io server entry point
    ├── config/                  # Database connection & seeders
    │   ├── db.js
    │   ├── categorySeeder.js
    │   ├── productSeeder.js
    │   ├── sellerSeeder.js
    │   └── chatSeeder.js
    ├── controllers/             # REST API business logic controllers
    ├── middleware/              # JWT & role authorization middleware
    ├── models/                  # Sequelize database models & index
    ├── routes/                  # Express API route declarations
    ├── services/                # Helper services
    ├── uploads/                 # Storage fallback directory
    └── utils/                   # Server utility formatters
```

---

## 🔑 Sample Test Accounts

Use any of the seeded credentials below to test different role interfaces:

| Role | Email Address | Password | Access Level |
| :--- | :--- | :--- | :--- |
| 🛡️ **Admin** | `admin@shopverse.com` | `admin123` | Full system control, moderation, user management, category management. |
| 🏪 **Seller** | `seller@shopverse.com` | `seller123` | Add/Edit/Delete products, Seller Dashboard metrics, view earnings in ₹, respond to buyer offers. |
| 🛍️ **Buyer** | `buyer@shopverse.com` | `buyer123` | Browse products, wishlist, submit price offers, send chat messages, write reviews. |

---

## ⚙️ Environment Variables

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (`backend/.env`)
```env
PORT=5000

# Database Configuration (MySQL 8.0 / SQLite in-memory fallback)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shopverse
DB_USER=root
DB_PASSWORD=

# JWT Secret Key
JWT_SECRET=your_jwt_secret_key_shopverse_2026

# Cloudinary Media Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🚀 Installation & Local Development Guide

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **MySQL** *(Optional)*: If MySQL is not running on port 3306, ShopVerse will automatically initialize in **Sequelize SQLite in-memory mode** for seamless development.

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/ShopVerse.git
cd ShopVerse
```

### Step 2: Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### Step 3: Configure Environment
Copy `.env.example` to `.env` in both root and `backend` directories.

### Step 4: Run Application

**Terminal 1 (Backend API Server)**:
```bash
cd backend
node server.js
```
*The backend server will automatically connect to DB, run Sequelize sync, and populate default seed categories, products, test users, and chat messages.*

**Terminal 2 (Frontend React App)**:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 📡 REST API Reference Overview

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new account (`Buyer` or `Seller`).
- `POST /api/auth/login` - Authenticate user & return JWT token.
- `GET /api/profile` - Fetch authenticated user profile.
- `PUT /api/profile` - Update user profile information.

### Products (`/api/products`)
- `GET /api/products` - Search, filter, and paginate products.
- `GET /api/products/:id` - Fetch single product details.
- `POST /api/products` - Create a new product listing (Seller).
- `PUT /api/products/:id` - Edit product listing (Seller).
- `DELETE /api/products/:id` - Delete product listing (Seller/Admin).

### Wishlist (`/api/wishlist`)
- `GET /api/wishlist` - View buyer wishlist items.
- `POST /api/wishlist` - Add product to wishlist.
- `DELETE /api/wishlist/:id` - Remove product from wishlist.

### Offers (`/api/offers`)
- `POST /api/offers` - Submit price offer to seller.
- `PUT /api/offers/:id` - Accept, reject, or counter-offer (Seller).

### Chat & Real-Time (`/api/messages`)
- `GET /api/conversations` - Fetch user conversation threads.
- `GET /api/messages/:conversationId` - Fetch chat history.
- `POST /api/messages` - Send message (triggers Socket.io emit).

### Admin Management (`/api/admin`)
- `GET /api/admin/dashboard` - Get overall system metrics and charts data.
- `GET /api/admin/users` - Manage users and seller verifications.
- `DELETE /api/admin/products/:id` - Moderate/remove reported product.

---

## 🌐 Production Deployment Guide

### 1. Frontend Deployment on Vercel
1. Push project to GitHub repository.
2. Sign in to [Vercel](https://vercel.com) and import the repository.
3. Set **Framework Preset** to `Vite`.
4. Add Environment Variable: `VITE_API_URL=https://your-backend-api.onrender.com/api`.
5. Click **Deploy**.

### 2. Backend Deployment on Render
1. Sign in to [Render](https://render.com) and create a **Web Service**.
2. Select your GitHub repository and set **Root Directory** to `backend`.
3. Set **Build Command**: `npm install`.
4. Set **Start Command**: `node server.js`.
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `JWT_SECRET=your_production_secret_key`
   - `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (MySQL Cloud DB details)
6. Click **Create Web Service**.

---

## 🔮 Future Enhancements
- [ ] Payment Gateway Integration (Razorpay / Stripe) for direct buyer checkouts.
- [ ] Push Notifications for Mobile Web Browsers.
- [ ] Artificial Intelligence Product Recommendation Engine.

---

## 📝 License & Author Information

Developed with ❤️ by **Senior Full-Stack Software Engineer**.  
*Prepared for internship demonstration and final-year capstone submission.*
