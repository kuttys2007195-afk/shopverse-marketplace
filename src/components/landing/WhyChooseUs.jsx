import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { FaShippingFast, FaShieldAlt, FaHeadset, FaUndoAlt } from 'react-icons/fa';

const WhyChooseUs = () => {
    const features = [
        { icon: FaShippingFast, title: 'Free & Fast Shipping', desc: 'On orders over ₹999' },
        { icon: FaShieldAlt, title: 'Secure Checkout', desc: '100% protected payments' },
        { icon: FaHeadset, title: '24/7 Support', desc: 'Ready to assist anytime' },
        { icon: FaUndoAlt, title: 'Easy Returns', desc: '7-day money back guarantee' }
    ];

    return (
        <div className="bg-white py-5 my-5 border-top border-bottom border-light shadow-sm">
            <Container>
                <Row className="g-4 text-center">
                    {features.map((feat, idx) => (
                        <Col xs={6} md={3} key={idx}>
                            <div className="d-flex flex-column align-items-center">
                                <div className="bg-light rounded-circle d-flex align-items-center justify-content-center mb-3 text-primary shadow-sm feature-icon" style={{ width: '70px', height: '70px' }}>
                                    <feat.icon size={30} />
                                </div>
                                <h6 className="fw-bold mb-1">{feat.title}</h6>
                                <p className="text-muted small mb-0">{feat.desc}</p>
                            </div>
                        </Col>
                    ))}
                </Row>
                <style>{`
                    .feature-icon { transition: all 0.3s ease; }
                    .feature-icon:hover { transform: scale(1.1); background-color: #0d6efd !important; color: white !important; box-shadow: 0 .5rem 1rem rgba(13,110,253,.25)!important; }
                `}</style>
            </Container>
        </div>
    );
};

export default WhyChooseUs;
