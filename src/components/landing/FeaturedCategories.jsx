import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { FaLaptop, FaTshirt, FaHome, FaFutbol, FaGamepad, FaBook } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const categories = [
    { title: 'Electronics', icon: FaLaptop, color: '#0d6efd' },
    { title: 'Fashion', icon: FaTshirt, color: '#e83e8c' },
    { title: 'Home & Kitchen', icon: FaHome, color: '#fd7e14' },
    { title: 'Sports', icon: FaFutbol, color: '#20c997' },
    { title: 'Gaming', icon: FaGamepad, color: '#6f42c1' },
    { title: 'Books', icon: FaBook, color: '#ffc107' }
];

const FeaturedCategories = () => {
    const navigate = useNavigate();

    return (
        <Container className="mb-5">
            <div className="d-flex justify-content-between align-items-end mb-4 border-bottom pb-2">
                <h3 className="fw-bold mb-0">Featured Categories</h3>
                <Button variant="link" onClick={() => navigate('/categories')} className="text-decoration-none fw-semibold p-0">
                    View All &rarr;
                </Button>
            </div>
            <Row className="g-3 g-md-4">
                {categories.map((cat, index) => (
                    <Col xs={6} md={4} lg={2} key={index}>
                        <Card
                            className="text-center h-100 border-0 shadow-sm category-card"
                            style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                            onClick={() => navigate(`/products?category=${encodeURIComponent(cat.title)}`)}
                        >
                            <Card.Body className="d-flex flex-column align-items-center py-4">
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center mb-3 icon-container transition"
                                    style={{ width: '80px', height: '80px', backgroundColor: `${cat.color}15`, color: cat.color }}
                                >
                                    <cat.icon size={36} />
                                </div>
                                <h6 className="card-title fw-bold text-dark mb-0">{cat.title}</h6>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <style>{`
                .category-card:hover { transform: translateY(-5px); box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important; }
                .category-card:hover .icon-container { background-color: currentColor !important; color: white !important; }
            `}</style>
        </Container>
    );
};

export default FeaturedCategories;

