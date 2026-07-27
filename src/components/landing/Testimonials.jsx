import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaQuoteLeft, FaStar } from 'react-icons/fa';

const Testimonials = () => {
    const reviews = [
        { name: 'Sarah Jenkins', role: 'Verified Shopper', text: 'Incredible speed and quality. The best online shopping experience I’ve ever had. Will recommend to everyone!' },
        { name: 'David Lee', role: 'Tech Enthusiast', text: 'Found exactly what I needed at a fraction of the cost from other retailers. Checkout was a breeze.' },
        { name: 'Maria Garcia', role: 'Interior Designer', text: 'The home collections are wonderful. Authentic products, safe packaging, and amazing customer support.' }
    ];

    return (
        <Container className="mb-5 pb-4">
            <div className="text-center mb-5">
                <h3 className="fw-bold">What Our Customers Say</h3>
                <p className="text-muted">Over 10,000+ satisfied customers globally.</p>
            </div>
            <Row className="g-4">
                {reviews.map((review, idx) => (
                    <Col md={4} key={idx}>
                        <Card className="h-100 border-0 shadow-sm bg-light text-start p-3 testimonial-card" style={{ borderRadius: '15px' }}>
                            <Card.Body>
                                <div className="d-flex mb-3 text-warning">
                                    {[...Array(5)].map((_, i) => <FaStar key={i} size={14} />)}
                                </div>
                                <FaQuoteLeft size={24} className="text-muted opacity-25 mb-3" />
                                <Card.Text className="fst-italic text-secondary">
                                    "{review.text}"
                                </Card.Text>
                                <div className="mt-4 d-flex align-items-center">
                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold me-3 shadow-sm" style={{ width: '45px', height: '45px' }}>
                                        {review.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h6 className="mb-0 fw-bold text-dark">{review.name}</h6>
                                        <small className="text-muted">{review.role}</small>
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
            <style>{`
                .testimonial-card { transition: all 0.3s ease; border: 1px solid transparent !important; }
                .testimonial-card:hover { transform: translateY(-5px); box-shadow: 0 .5rem 1rem rgba(0,0,0,.1)!important; border-color: rgba(13,110,253,.2) !important; }
            `}</style>
        </Container>
    );
};

export default Testimonials;
