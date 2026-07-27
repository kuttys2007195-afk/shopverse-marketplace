import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, InputGroup } from 'react-bootstrap';
import { FaSearch } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
        } else {
            navigate('/products');
        }
    };

    const handlePopularClick = (tag) => {
        navigate(`/products?search=${encodeURIComponent(tag)}`);
    };

    return (
        <div className="bg-dark text-white pt-5 pb-5 mb-5 shadow-sm border-bottom border-5 border-warning" style={{ minHeight: '350px', display: 'flex', alignItems: 'center' }}>
            <Container>
                <Row className="justify-content-center text-center">
                    <Col md={10} lg={8}>
                        <h1 className="display-4 fw-bolder mb-3 tracking-tight">Shop Everything. Find Anything.</h1>
                        <p className="lead fw-normal text-light mb-4">Discover millions of products with amazing deals, customer reviews, and fast shipping right to your door.</p>

                        <Form onSubmit={handleSearch} className="p-2 bg-white rounded-3 shadow-lg mx-auto" style={{ maxWidth: '700px' }}>
                            <InputGroup size="lg">
                                <Form.Control
                                    type="text"
                                    placeholder="Search for products, brands, or categories..."
                                    className="border-0 shadow-none bg-transparent text-dark"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Button type="submit" variant="warning" className="px-4 ms-1 rounded fw-bold text-dark d-flex align-items-center gap-2">
                                    <FaSearch /> <span className="d-none d-sm-inline">Search</span>
                                </Button>
                            </InputGroup>
                        </Form>

                        <div className="mt-4 fs-6">
                            <span className="me-2 text-muted fw-bold">Popular:</span>
                            <span onClick={() => handlePopularClick('Smartphones')} className="text-light me-3 border-bottom border-secondary hover-warning cursor-pointer" style={{ cursor: 'pointer' }}>Smartphones</span>
                            <span onClick={() => handlePopularClick('Laptops')} className="text-light me-3 border-bottom border-secondary hover-warning cursor-pointer" style={{ cursor: 'pointer' }}>Laptops</span>
                            <span onClick={() => handlePopularClick('Headphones')} className="text-light border-bottom border-secondary hover-warning cursor-pointer" style={{ cursor: 'pointer' }}>Headphones</span>
                        </div>
                    </Col>
                </Row>
            </Container>
            <style>{`
                .hover-warning:hover { color: #ffc107 !important; border-color: #ffc107 !important; }
                .cursor-pointer { cursor: pointer; }
            `}</style>
        </div>
    );
};

export default HeroSection;

