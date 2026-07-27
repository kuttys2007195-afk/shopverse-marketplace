import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Spinner, Container } from 'react-bootstrap';

const ProtectedRoute = ({ allowedRoles, children }) => {
    const { isAuthenticated, role, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center min-vh-50 py-5 text-center">
                <div>
                    <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
                    <p className="mt-3 text-muted fw-semibold">Verifying credentials & role authorization...</p>
                </div>
            </Container>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && allowedRoles.length > 0 && (!role || !allowedRoles.includes(role))) {
        // Redirect unauthorized user to their respective default home/dashboard based on role
        if (role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
        if (role === 'Seller') return <Navigate to="/seller/dashboard" replace />;
        if (role === 'Buyer') return <Navigate to="/buyer/dashboard" replace />;
        return <Navigate to="/products" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;
