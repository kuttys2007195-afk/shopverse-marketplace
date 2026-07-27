import React, { useState } from 'react';
import { Modal, Button, Badge, Row, Col } from 'react-bootstrap';
import {
    FaTag,
    FaMapMarkerAlt,
    FaCheckCircle,
    FaClock,
    FaEnvelope,
    FaPhone,
    FaShoppingCart,
    FaShieldAlt,
    FaEye
} from 'react-icons/fa';

const ProductDetailModal = ({ show, handleClose, product }) => {
    const [activeImage, setActiveImage] = useState(null);

    if (!product) return null;

    // Parse product images
    let images = [];
    try {
        images = typeof product.productImages === 'string'
            ? JSON.parse(product.productImages)
            : (product.productImages || []);
    } catch (e) {
        images = [product.productImages];
    }

    if (images.length === 0) {
        images = ['https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80'];
    }

    const selectedImg = activeImage || images[0];
    const setSelectedImg = setActiveImage;

    // Format currency in Indian Rupees (en-IN, INR)
    const formattedPrice = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(product.price || 0);

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
            <Modal.Header closeButton className="bg-light border-0">
                <Modal.Title className="fw-bold fs-5 text-primary d-flex align-items-center gap-2">
                    <FaTag /> Product Details
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
                <Row className="g-4">
                    {/* Left Column: Image Gallery */}
                    <Col md={6}>
                        <div className="product-detail-img-container rounded-4 overflow-hidden shadow-sm bg-light mb-3">
                            <img
                                src={selectedImg || images[0]}
                                alt={product.productName}
                                className="img-fluid w-100 object-fit-cover"
                                style={{ height: '300px', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                                }}
                            />
                        </div>

                        {/* Thumbnails if multiple images */}
                        {images.length > 1 && (
                            <div className="d-flex gap-2 overflow-auto pb-2">
                                {images.map((imgUrl, index) => (
                                    <img
                                        key={index}
                                        src={imgUrl}
                                        alt={`Thumbnail ${index}`}
                                        className={`rounded border p-1 cursor-pointer ${selectedImg === imgUrl ? 'border-primary border-2' : ''}`}
                                        style={{ width: '60px', height: '60px', objectFit: 'cover', cursor: 'pointer' }}
                                        onClick={() => setSelectedImg(imgUrl)}
                                    />
                                ))}
                            </div>
                        )}
                    </Col>

                    {/* Right Column: Product Details & Seller Info */}
                    <Col md={6} className="d-flex flex-column justify-content-between">
                        <div>
                            {/* Badges */}
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <Badge bg="primary" className="px-3 py-2 rounded-pill">
                                    {product.category?.categoryName || 'General'}
                                </Badge>
                                <Badge bg={product.productCondition === 'New' ? 'success' : 'warning'} className="px-3 py-2 rounded-pill">
                                    Condition: {product.productCondition}
                                </Badge>
                                <Badge bg="info" className="text-dark px-3 py-2 rounded-pill">
                                    {product.status || 'Available'}
                                </Badge>
                            </div>

                            {/* Title */}
                            <h3 className="fw-bold text-dark mb-2">{product.productName}</h3>

                            {/* Price in INR */}
                            <div className="display-6 fw-bold text-primary mb-3">
                                {formattedPrice}
                            </div>

                            {/* Location & Posted Time */}
                            <div className="d-flex flex-wrap gap-3 text-muted mb-3 border-bottom pb-3">
                                <span className="d-flex align-items-center gap-1">
                                    <FaMapMarkerAlt className="text-danger" /> {product.location}
                                </span>
                                <span className="d-flex align-items-center gap-1">
                                    <FaClock /> Listed on {new Date(product.createdAt).toLocaleDateString('en-IN')}
                                </span>
                                <span className="d-flex align-items-center gap-1">
                                    <FaEye /> {product.viewsCount || 0} views
                                </span>
                            </div>

                            {/* Description */}
                            <div className="mb-4">
                                <h6 className="fw-semibold text-secondary mb-2">Description</h6>
                                <p className="text-muted lh-base" style={{ whiteSpace: 'pre-line' }}>
                                    {product.description || 'No detailed description provided for this product.'}
                                </p>
                            </div>
                        </div>

                        {/* Seller Card Box */}
                        <div className="p-3 bg-light rounded-3 border">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <div className="d-flex align-items-center gap-2">
                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px' }}>
                                        {product.seller?.fullName?.charAt(0) || 'S'}
                                    </div>
                                    <div>
                                        <div className="fw-bold d-flex align-items-center gap-1">
                                            {product.seller?.fullName || 'ShopVerse Verified Seller'}
                                            <FaCheckCircle className="text-primary fs-6" title="Verified Seller" />
                                        </div>
                                        <small className="text-muted d-flex align-items-center gap-1">
                                            <FaShieldAlt className="text-success" /> Verified Member
                                        </small>
                                    </div>
                                </div>
                            </div>
                            <div className="small text-muted d-flex flex-column gap-1 mt-2">
                                {product.seller?.email && (
                                    <span className="d-flex align-items-center gap-2">
                                        <FaEnvelope className="text-primary" /> {product.seller.email}
                                    </span>
                                )}
                                {product.seller?.phoneNumber && (
                                    <span className="d-flex align-items-center gap-2">
                                        <FaPhone className="text-success" /> {product.seller.phoneNumber}
                                    </span>
                                )}
                            </div>
                        </div>
                    </Col>
                </Row>
            </Modal.Body>
            <Modal.Footer className="bg-light border-0">
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
                <Button variant="success" className="px-4 fw-bold d-flex align-items-center gap-2">
                    <FaShoppingCart /> Buy Now
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ProductDetailModal;
