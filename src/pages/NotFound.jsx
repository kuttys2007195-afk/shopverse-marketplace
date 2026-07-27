import React from 'react';
import { Container, Button, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaExclamationTriangle, FaHome, FaShoppingBag } from 'react-icons/fa';

const NotFound = () => {
    const navigate = useNavigate();

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-75 py-5">
            <Card className="border-0 shadow-lg rounded-4 p-5 text-center max-w-500">
                <div className="bg-warning-subtle text-warning rounded-circle p-4 d-inline-flex mx-auto mb-3">
                    <FaExclamationTriangle size={48} />
                </div>
                <h1 className="display-4 fw-bold text-dark mb-2">404</h1>
                <h4 className="fw-bold text-secondary mb-3">Page Not Found</h4>
                <p className="text-muted mb-4">
                    The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                </p>
                <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
                    <Button variant="primary" size="lg" onClick={() => navigate('/')} className="fw-bold px-4 rounded-3 d-flex align-items-center justify-content-center gap-2">
                        <FaHome /> Go to Home
                    </Button>
                    <Button variant="outline-dark" size="lg" onClick={() => navigate('/products')} className="fw-bold px-4 rounded-3 d-flex align-items-center justify-content-center gap-2">
                        <FaShoppingBag /> Browse Products
                    </Button>
                </div>
            </Card>
        </Container>
    );
};

export default NotFound;
