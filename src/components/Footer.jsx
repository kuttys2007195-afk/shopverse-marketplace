import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="bg-dark text-light py-4 mt-auto">
            <Container>
                <Row>
                    <Col md={4} className="mb-3">
                        <h5>ShopVerse</h5>
                        <p className="text-muted">Your premium shopping destination for all things amazing.</p>
                    </Col>
                    <Col md={4} className="mb-3">
                        <h5>Quick Links</h5>
                        <ul className="list-unstyled text-muted">
                            <li>Home</li>
                            <li>Products</li>
                            <li>About Us</li>
                            <li>Contact</li>
                        </ul>
                    </Col>
                    <Col md={4}>
                        <h5>Follow Us</h5>
                        <div className="d-flex gap-3">
                            <FaFacebook size={24} className="text-muted custom-hover" />
                            <FaTwitter size={24} className="text-muted custom-hover" />
                            <FaInstagram size={24} className="text-muted custom-hover" />
                        </div>
                    </Col>
                </Row>
                <div className="text-center text-muted mt-3 pt-3 border-top border-secondary">
                    &copy; {new Date().getFullYear()} ShopVerse. All rights reserved.
                </div>
            </Container>
        </footer>
    );
};

export default Footer;
