import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Spinner, Container } from 'react-bootstrap';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy loading pages for optimal performance
const Home = lazy(() => import('./pages/Home'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Categories = lazy(() => import('./pages/Categories'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const AddProduct = lazy(() => import('./pages/AddProduct'));
const EditProduct = lazy(() => import('./pages/EditProduct'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const MyOffers = lazy(() => import('./pages/MyOffers'));
const Messages = lazy(() => import('./pages/Messages'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SellerVerification = lazy(() => import('./pages/SellerVerification'));
const AdminVerification = lazy(() => import('./pages/AdminVerification'));
const MyReviews = lazy(() => import('./pages/MyReviews'));
const AdminReports = lazy(() => import('./pages/AdminReports'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const BuyerDashboard = lazy(() => import('./pages/BuyerDashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const ReportProduct = lazy(() => import('./pages/ReportProduct'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Loading Fallback Component
const PageLoader = () => (
    <Container className="d-flex justify-content-center align-items-center py-5 min-vh-50">
        <div className="text-center">
            <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
            <p className="mt-3 text-muted fw-semibold">Loading ShopVerse...</p>
        </div>
    </Container>
);

function App() {
    return (
        <AuthProvider>
            <SocketProvider>
                <BrowserRouter>
                    <Suspense fallback={<PageLoader />}>
                        <Routes>
                            <Route path="/" element={<MainLayout />}>
                                {/* Public Routes */}
                                <Route index element={<Home />} />
                                <Route path="landing" element={<LandingPage />} />
                                <Route path="categories" element={<Categories />} />
                                <Route path="products" element={<Products />} />
                                <Route path="products/:id" element={<ProductDetails />} />
                                <Route path="login" element={<Login />} />
                                <Route path="register" element={<Register />} />

                                {/* Protected Routes (All Authenticated Users) */}
                                <Route element={<ProtectedRoute />}>
                                    <Route path="wishlist" element={<Wishlist />} />
                                    <Route path="offers" element={<MyOffers />} />
                                    <Route path="messages" element={<Messages />} />
                                    <Route path="notifications" element={<NotificationsPage />} />
                                    <Route path="profile" element={<Profile />} />
                                    <Route path="seller/verify" element={<SellerVerification />} />
                                    <Route path="verification" element={<SellerVerification />} />
                                    <Route path="buyer/reviews" element={<MyReviews />} />
                                    <Route path="reviews" element={<MyReviews />} />
                                    <Route path="report-product" element={<ReportProduct />} />
                                    <Route path="products/:id/report" element={<ReportProduct />} />
                                </Route>

                                {/* Buyer Protected Routes */}
                                <Route element={<ProtectedRoute allowedRoles={['Buyer', 'Admin']} />}>
                                    <Route path="buyer/dashboard" element={<BuyerDashboard />} />
                                    <Route path="dashboard/buyer" element={<BuyerDashboard />} />
                                    <Route path="buyer/offers" element={<MyOffers />} />
                                </Route>

                                {/* Seller & Admin Protected Routes */}
                                <Route element={<ProtectedRoute allowedRoles={['Seller', 'Admin']} />}>
                                    <Route path="dashboard" element={<Dashboard />} />
                                    <Route path="seller/dashboard" element={<Dashboard />} />
                                    <Route path="products/add" element={<AddProduct />} />
                                    <Route path="seller/add-product" element={<AddProduct />} />
                                    <Route path="products/edit/:id" element={<EditProduct />} />
                                    <Route path="seller/edit-product/:id" element={<EditProduct />} />
                                </Route>

                                {/* Admin Protected Routes */}
                                <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
                                    <Route path="admin" element={<AdminDashboard />} />
                                    <Route path="admin/dashboard" element={<AdminDashboard />} />
                                    <Route path="admin/verifications" element={<AdminVerification />} />
                                    <Route path="admin/reports" element={<AdminReports />} />
                                </Route>

                                {/* 404 Not Found Catch-All */}
                                <Route path="*" element={<NotFound />} />
                            </Route>
                        </Routes>
                    </Suspense>
                </BrowserRouter>
            </SocketProvider>
        </AuthProvider>
    );
}

export default App;
