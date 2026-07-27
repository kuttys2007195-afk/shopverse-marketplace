import React, { useState } from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaHeart,
    FaRegHeart,
    FaMapMarkerAlt,
    FaCheckCircle,
    FaClock,
    FaEye,
    FaTag,
    FaUserCheck
} from 'react-icons/fa';

const ProductCard = ({ product, onViewDetails, isWishlisted = false, onToggleWishlist }) => {
    const navigate = useNavigate();
    const [wishlist, setWishlist] = useState(isWishlisted);

    // Parse product images
    let images = [];
    try {
        images = typeof product.productImages === 'string'
            ? JSON.parse(product.productImages)
            : (product.productImages || []);
    } catch (e) {
        images = [product.productImages];
    }

    const mainImage = images[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';

    // Format currency in Indian Rupees (en-IN, INR)
    const formattedPrice = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(product.price || 0);

    // Format posted date
    const formatDate = (dateString) => {
        if (!dateString) return 'Recently';
        const date = new Date(dateString);
        const now = new Date();
        const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays < 30) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    };

    const handleWishlistClick = (e) => {
        e.stopPropagation();
        const newWishlistState = !wishlist;
        setWishlist(newWishlistState);
        if (onToggleWishlist) {
            onToggleWishlist(product, newWishlistState);
        }
    };

    const handleViewClick = () => {
        if (onViewDetails) {
            onViewDetails(product);
        } else {
            navigate(`/products/${product.id}`);
        }
    };

    return (
        <Card className="h-100 shadow-sm product-card border-0 rounded-4 overflow-hidden">
            <div className="product-img-wrapper position-relative">
                {/* Condition Badge (New / Used) */}
                <Badge
                    bg={product.productCondition === 'New' ? 'success' : 'warning'}
                    className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill shadow-sm fw-semibold"
                >
                    {product.productCondition}
                </Badge>

                {/* Wishlist Button */}
                <Button
                    variant="light"
                    className="wishlist-btn position-absolute top-0 end-0 m-3 rounded-circle p-2 shadow-sm d-flex align-items-center justify-content-center"
                    onClick={handleWishlistClick}
                    title={wishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                    {wishlist ? (
                        <FaHeart className="text-danger fs-5 pulse-heart" />
                    ) : (
                        <FaRegHeart className="text-secondary fs-5" />
                    )}
                </Button>

                {/* Main Product Image */}
                <Card.Img
                    variant="top"
                    src={mainImage}
                    alt={product.productName}
                    className="product-card-img"
                    onClick={handleViewClick}
                    style={{ cursor: 'pointer' }}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                    }}
                />
            </div>

            <Card.Body className="d-flex flex-column justify-content-between p-3 bg-white">
                <div>
                    {/* Category & Location Badges */}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <Badge bg="light" className="text-primary border px-2 py-1 rounded-2 fw-semibold">
                            <FaTag className="me-1 fs-7" />
                            {product.category?.categoryName || 'General'}
                        </Badge>
                        <small className="text-muted d-flex align-items-center gap-1">
                            <FaMapMarkerAlt className="text-danger fs-7" />
                            {product.location}
                        </small>
                    </div>

                    {/* Product Name */}
                    <Card.Title
                        className="product-title fw-bold fs-6 mb-2 text-dark text-truncate cursor-pointer"
                        title={product.productName}
                        onClick={handleViewClick}
                    >
                        {product.productName}
                    </Card.Title>

                    {/* Price in INR */}
                    <div className="fs-5 fw-bold text-primary mb-3">
                        {formattedPrice}
                    </div>
                </div>

                {/* Footer Meta Details & View Button */}
                <div className="pt-2 border-top">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        {/* Seller Info & Verification Badge */}
                        <div className="d-flex align-items-center gap-1 text-truncate pe-2">
                            <FaUserCheck className="text-success fs-7" />
                            <small className="fw-semibold text-secondary text-truncate" title={product.seller?.fullName || 'Verified Seller'}>
                                {product.seller?.fullName || 'ShopVerse Seller'}
                            </small>
                            <FaCheckCircle className="text-primary fs-7" title="Verified Seller Badge" />
                        </div>

                        {/* Posted Time */}
                        <small className="text-muted d-flex align-items-center gap-1 flex-shrink-0">
                            <FaClock className="fs-7" />
                            {formatDate(product.createdAt)}
                        </small>
                    </div>

                    {/* Action Button */}
                    <Button
                        variant="outline-primary"
                        className="w-100 py-2 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2 view-details-btn"
                        onClick={handleViewClick}
                    >
                        <FaEye /> View Details
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
};

export default ProductCard;
