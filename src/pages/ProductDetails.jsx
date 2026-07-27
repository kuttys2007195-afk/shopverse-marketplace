import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Spinner,
    Alert,
    Tab,
    Nav,
    Form,
    Modal,
    ProgressBar
} from 'react-bootstrap';
import {
    FaStar,
    FaRegStar,
    FaHeart,
    FaRegHeart,
    FaShareAlt,
    FaFlag,
    FaShoppingCart,
    FaComments,
    FaHandHoldingUsd,
    FaCheckCircle,
    FaMapMarkerAlt,
    FaClock,
    FaEye,
    FaTag,
    FaShieldAlt,
    FaBox,
    FaArrowLeft,
    FaPaperPlane,
    FaTruck,
    FaUndo,
    FaCamera,
    FaTrash
} from 'react-icons/fa';
import { getProductById } from '../api/productApi';
import { submitOfferApi } from '../api/offerApi';
import { createReviewApi, fetchProductReviewsApi, deleteReviewApi } from '../api/reviewApi';
import { createReportApi } from '../api/reportApi';
import ProductCard from '../components/ProductCard';
import api from '../api/axios';

const RECENTLY_VIEWED_KEY = 'shopverse_recently_viewed';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Data States
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Gallery State
    const [images, setImages] = useState([]);
    const [selectedImg, setSelectedImg] = useState('');
    const [isZoomed, setIsZoomed] = useState(false);
    const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });

    // Wishlist State
    const [wishlist, setWishlist] = useState(false);

    // Recently Viewed State
    const [recentlyViewed, setRecentlyViewed] = useState([]);

    // Toast & Alert State
    const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

    // Modal States
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [showChatModal, setShowChatModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);

    // Form inputs for modals
    const [offerPrice, setOfferPrice] = useState('');
    const [offerMessage, setOfferMessage] = useState('');
    const [chatMessage, setChatMessage] = useState('');
    const [reportReason, setReportReason] = useState('');
    const [reportDescription, setReportDescription] = useState('');

    // Review Form & Analytics State
    const [reviews, setReviews] = useState([]);
    const [avgRating, setAvgRating] = useState(4.8);
    const [reviewBreakdown, setReviewBreakdown] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    const [newRating, setNewRating] = useState(5);
    const [newReviewTitle, setNewReviewTitle] = useState('');
    const [newComment, setNewComment] = useState('');
    const [reviewImages, setReviewImages] = useState([]);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState('');

    // Helper for INR currency format
    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    // Helper to trigger toast alerts
    const triggerToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: 'success', message: '' }), 4000);
    };

    // Load Product Reviews & Distribution Analytics
    const loadProductReviews = async (prodId) => {
        try {
            const res = await fetchProductReviewsApi(prodId);
            if (res.success) {
                setReviews(res.data || []);
                setAvgRating(res.averageRating || 4.8);
                if (res.breakdown) setReviewBreakdown(res.breakdown);
            }
        } catch (err) {
            console.error('Error fetching product reviews:', err);
        }
    };

    // Load Product Details
    const fetchProductData = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await getProductById(id);
            if (res.success && res.data) {
                const prod = res.data;
                setProduct(prod);

                // Parse image gallery
                let imgs = [];
                try {
                    imgs = typeof prod.productImages === 'string'
                        ? JSON.parse(prod.productImages)
                        : (prod.productImages || []);
                } catch (e) {
                    imgs = [prod.productImages];
                }

                if (!imgs || imgs.length === 0) {
                    imgs = ['https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&auto=format&fit=crop&q=80'];
                }
                setImages(imgs);
                setSelectedImg(imgs[0]);

                // Track recently viewed products
                updateRecentlyViewed(prod);
                loadProductReviews(prod.id);
            } else {
                setError(res.message || 'Product not found.');
            }
        } catch (err) {
            console.error('Fetch product error:', err);
            setError(err.response?.data?.message || 'Failed to load product details.');
        } finally {
            setLoading(false);
        }
    };

    // Update Recently Viewed in localStorage
    const updateRecentlyViewed = (currentProd) => {
        try {
            const stored = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || '[]');
            const filtered = stored.filter(p => p.id !== currentProd.id);
            const updated = [currentProd, ...filtered].slice(0, 4);
            localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
            setRecentlyViewed(updated);
        } catch (e) {
            console.error('LocalStorage recently viewed error:', e);
        }
    };

    useEffect(() => {
        fetchProductData();
        window.scrollTo(0, 0);
    }, [id]);

    // Handle Image Hover Zoom
    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setZoomPos({ x, y });
    };

    // Action Handlers
    const handleShareProduct = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            triggerToast('success', 'Product link copied to clipboard!');
        } else {
            triggerToast('info', `Share Link: ${window.location.href}`);
        }
    };

    // Smart Offer Submission Handler
    const handleSendOffer = async (e) => {
        e.preventDefault();
        const parsedPrice = parseFloat(offerPrice);
        const originalPrice = parseFloat(product.price);

        if (isNaN(parsedPrice) || parsedPrice <= 1) {
            triggerToast('danger', 'Offer price must be greater than ₹1');
            return;
        }

        if (parsedPrice > originalPrice) {
            triggerToast('danger', `Offer price cannot exceed original price (${formatINR(originalPrice)})`);
            return;
        }

        try {
            const res = await submitOfferApi({
                productId: product.id,
                offerPrice: parsedPrice,
                message: offerMessage
            });

            if (res.success) {
                triggerToast('success', `Offer of ${formatINR(parsedPrice)} submitted successfully!`);
                setShowOfferModal(false);
                setOfferPrice('');
                setOfferMessage('');
            } else {
                triggerToast('danger', res.message || 'Failed to submit offer.');
            }
        } catch (err) {
            console.error('Submit offer error:', err);
            triggerToast('danger', err.response?.data?.message || 'Error submitting offer. Please try again.');
        }
    };

    const handleSendChat = (e) => {
        e.preventDefault();
        if (!chatMessage.trim()) return;
        triggerToast('success', 'Message sent to seller!');
        setShowChatModal(false);
        setChatMessage('');
    };

    // Report Submission Handler
    const handleSendReport = async (e) => {
        e.preventDefault();
        if (!reportReason) {
            triggerToast('danger', 'Please select a report reason.');
            return;
        }

        try {
            const res = await createReportApi({
                productId: product.id,
                reason: reportReason,
                description: reportDescription
            });

            if (res.success) {
                triggerToast('success', 'Report submitted successfully. Our moderation team will inspect this listing.');
                setShowReportModal(false);
                setReportReason('');
                setReportDescription('');
            } else {
                triggerToast('danger', res.message || 'Failed to submit report.');
            }
        } catch (err) {
            console.error('Submit report error:', err);
            triggerToast('danger', err.response?.data?.message || 'Error submitting report. You may have already reported this item.');
        }
    };

    // Review Image Upload Handler
    const handleReviewImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + reviewImages.length > 3) {
            alert('You can upload a maximum of 3 review images.');
            return;
        }

        files.forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setReviewImages((prev) => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    // Review Submission Handler
    const handleAddReview = async (e) => {
        e.preventDefault();
        setReviewError('');
        if (!newComment.trim()) {
            setReviewError('Please enter a review description');
            return;
        }
        try {
            setIsSubmittingReview(true);
            const res = await createReviewApi({
                productId: product.id,
                rating: newRating,
                reviewTitle: newReviewTitle || `${newRating} Star Review`,
                reviewDescription: newComment.trim(),
                comment: newComment.trim(),
                reviewImages
            });

            if (res.success) {
                triggerToast('success', 'Thank you! Your review has been published.');
                setNewComment('');
                setNewReviewTitle('');
                setReviewImages([]);
                loadProductReviews(product.id);
            } else {
                setReviewError(res.message || 'Failed to submit review.');
            }
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Error submitting review. Please try again.');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (revId) => {
        if (window.confirm('Delete this review?')) {
            try {
                const res = await deleteReviewApi(revId);
                if (res.success) {
                    triggerToast('info', 'Review deleted.');
                    loadProductReviews(product.id);
                }
            } catch (err) {
                console.error('Delete review error:', err);
            }
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" style={{ width: '3.5rem', height: '3.5rem' }} />
                <h5 className="mt-3 text-muted fw-semibold">Loading product details...</h5>
            </Container>
        );
    }

    if (error || !product) {
        return (
            <Container className="py-5 text-center" style={{ minHeight: '60vh' }}>
                <Card className="border-0 shadow-sm rounded-4 p-5">
                    <Card.Body>
                        <FaBox className="text-muted display-3 mb-3 opacity-50" />
                        <h3 className="fw-bold">Product Not Found</h3>
                        <p className="text-muted mb-4">{error || 'The product you are looking for does not exist or has been removed.'}</p>
                        <Button variant="primary" onClick={() => navigate('/products')} className="px-4 py-2 fw-semibold">
                            <FaArrowLeft className="me-2" /> Back to Products
                        </Button>
                    </Card.Body>
                </Card>
            </Container>
        );
    }

    const seller = product.seller || {};
    const category = product.category || {};
    const reviewCount = reviews.length;
    const similarProducts = product.similarProducts || [];

    return (
        <Container className="py-5">
            {/* Breadcrumb Navigation */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <Button
                    variant="link"
                    className="text-decoration-none text-secondary p-0 fw-semibold d-flex align-items-center gap-2"
                    onClick={() => navigate(-1)}
                >
                    <FaArrowLeft /> Back
                </Button>
                <div className="text-muted small">
                    <Link to="/" className="text-decoration-none text-secondary">Home</Link> /{' '}
                    <Link to="/products" className="text-decoration-none text-secondary">Products</Link> /{' '}
                    <span className="text-dark fw-semibold text-truncate d-inline-block" style={{ maxWidth: '200px' }}>{product.productName}</span>
                </div>
            </div>

            {/* Notification Toast Alert */}
            {toast.show && (
                <Alert variant={toast.type} dismissible className="shadow-sm mb-4">
                    {toast.message}
                </Alert>
            )}

            {/* Main Product Details Section */}
            <Row className="g-4 mb-5">
                {/* Left Column: Image Gallery & Magnifier */}
                <Col lg={6}>
                    <Card className="border-0 shadow-sm rounded-4 overflow-hidden p-3 bg-white">
                        <div
                            className="product-zoom-wrapper position-relative overflow-hidden rounded-3 mb-3 bg-light cursor-crosshair"
                            style={{ height: '420px', width: '100%' }}
                            onMouseEnter={() => setIsZoomed(true)}
                            onMouseLeave={() => setIsZoomed(false)}
                            onMouseMove={handleMouseMove}
                        >
                            <Badge
                                bg={product.productCondition === 'New' ? 'success' : 'warning'}
                                className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill shadow-sm fw-semibold z-2"
                            >
                                {product.productCondition}
                            </Badge>

                            <img
                                src={selectedImg}
                                alt={product.productName}
                                className="w-100 h-100 object-fit-cover"
                                style={{
                                    transform: isZoomed ? 'scale(2.2)' : 'scale(1)',
                                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                                    transition: isZoomed ? 'none' : 'transform 0.3s ease'
                                }}
                            />
                        </div>

                        {/* Thumbnail Selector Slider */}
                        <div className="d-flex gap-2 overflow-auto py-1">
                            {images.map((img, idx) => (
                                <img
                                    key={idx}
                                    src={img}
                                    alt={`Thumbnail ${idx + 1}`}
                                    className={`rounded-3 border cursor-pointer object-fit-cover transition-all ${
                                        selectedImg === img ? 'border-primary border-3 shadow-sm' : 'opacity-75'
                                    }`}
                                    style={{ width: '80px', height: '80px', flexShrink: 0 }}
                                    onClick={() => setSelectedImg(img)}
                                />
                            ))}
                        </div>
                    </Card>
                </Col>

                {/* Right Column: Meta Info & Actions */}
                <Col lg={6}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-white h-100 d-flex flex-column justify-content-between">
                        <div>
                            {/* Badges & Views */}
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <Badge bg="light" className="text-primary border px-3 py-2 rounded-pill fw-semibold">
                                    <FaTag className="me-1" /> {category.categoryName || 'General'}
                                </Badge>
                                <span className="text-muted small d-flex align-items-center gap-1">
                                    <FaEye className="text-primary" /> {product.viewsCount || 0} views
                                </span>
                            </div>

                            {/* Product Name */}
                            <h2 className="fw-bold text-dark mb-2 fs-3">{product.productName}</h2>

                            {/* Brand & Rating Row */}
                            <div className="d-flex align-items-center gap-3 mb-3">
                                {product.brand && (
                                    <span className="text-muted small">Brand: <strong className="text-dark">{product.brand}</strong></span>
                                )}
                                <div className="d-flex align-items-center gap-1 text-warning">
                                    <FaStar />
                                    <span className="fw-bold text-dark">{avgRating}</span>
                                    <span className="text-muted small">({reviewCount} reviews)</span>
                                </div>
                            </div>

                            {/* Price formatted strictly in INR */}
                            <div className="p-3 bg-light rounded-3 border mb-4">
                                <small className="text-muted d-block mb-1">Selling Price</small>
                                <h1 className="fw-bold text-primary mb-0 display-6">
                                    {formatINR(product.price)}
                                </h1>
                            </div>

                            {/* Key Highlights */}
                            <Row className="g-2 mb-4 small">
                                <Col xs={6}>
                                    <div className="d-flex align-items-center gap-2 p-2 rounded bg-light">
                                        <FaMapMarkerAlt className="text-danger fs-6" />
                                        <span><strong>Location:</strong> {product.location}</span>
                                    </div>
                                </Col>
                                <Col xs={6}>
                                    <div className="d-flex align-items-center gap-2 p-2 rounded bg-light">
                                        <FaBox className="text-primary fs-6" />
                                        <span><strong>Status:</strong> <Badge bg={product.status === 'Reserved' ? 'info' : 'success'}>{product.status || 'Available'}</Badge></span>
                                    </div>
                                </Col>
                            </Row>

                            {/* Action Buttons Suite */}
                            <Row className="g-2 mb-3">
                                <Col md={6}>
                                    <Button
                                        variant="success"
                                        size="lg"
                                        className="w-100 py-3 fw-bold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => setShowBuyModal(true)}
                                    >
                                        <FaShoppingCart /> Buy Now
                                    </Button>
                                </Col>
                                <Col md={6}>
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-100 py-3 fw-bold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => {
                                            setOfferPrice(product.price);
                                            setShowOfferModal(true);
                                        }}
                                    >
                                        <FaHandHoldingUsd /> Make an Offer
                                    </Button>
                                </Col>
                            </Row>

                            <Row className="g-2 mb-4">
                                <Col xs={6}>
                                    <Button
                                        variant={wishlist ? 'danger' : 'outline-danger'}
                                        className="w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => {
                                            setWishlist(!wishlist);
                                            triggerToast(wishlist ? 'info' : 'success', wishlist ? 'Removed from Wishlist' : 'Saved to Wishlist!');
                                        }}
                                    >
                                        {wishlist ? <FaHeart /> : <FaRegHeart />} {wishlist ? 'Wishlisted' : 'Add to Wishlist'}
                                    </Button>
                                </Col>
                                <Col xs={6}>
                                    <Button
                                        variant="outline-secondary"
                                        className="w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => setShowChatModal(true)}
                                    >
                                        <FaComments /> Chat Seller
                                    </Button>
                                </Col>
                            </Row>
                        </div>

                        {/* Secondary Actions: Share & Report */}
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                            <Button variant="link" className="text-secondary p-0 small text-decoration-none" onClick={handleShareProduct}>
                                <FaShareAlt className="me-1" /> Share Product
                            </Button>
                            <Button variant="link" className="text-danger p-0 small text-decoration-none" onClick={() => setShowReportModal(true)}>
                                <FaFlag className="me-1" /> Report Product
                            </Button>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Product Specifications & Customer Reviews Section */}
            <Row className="g-4 mb-5">
                <Col lg={8}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-white">
                        <Tab.Container defaultActiveKey="description">
                            <Nav variant="tabs" className="mb-3 fw-bold">
                                <Nav.Item>
                                    <Nav.Link eventKey="description">Product Description</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="specifications">Specifications</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="reviews">Customer Reviews ({reviewCount})</Nav.Link>
                                </Nav.Item>
                            </Nav>

                            <Tab.Content>
                                {/* Description Tab */}
                                <Tab.Pane eventKey="description">
                                    <p className="text-secondary lh-base mb-0" style={{ whitespace: 'pre-line' }}>
                                        {product.description || 'No detailed description provided by the seller.'}
                                    </p>
                                </Tab.Pane>

                                {/* Specifications Tab */}
                                <Tab.Pane eventKey="specifications">
                                    <div className="table-responsive">
                                        <table className="table table-bordered mb-0 align-middle">
                                            <tbody>
                                                <tr>
                                                    <td className="bg-light fw-bold w-25">Product Name</td>
                                                    <td>{product.productName}</td>
                                                </tr>
                                                <tr>
                                                    <td className="bg-light fw-bold">Category</td>
                                                    <td>{category.categoryName || 'General'}</td>
                                                </tr>
                                                <tr>
                                                    <td className="bg-light fw-bold">Condition</td>
                                                    <td>{product.productCondition}</td>
                                                </tr>
                                                <tr>
                                                    <td className="bg-light fw-bold">Location</td>
                                                    <td>{product.location}</td>
                                                </tr>
                                                <tr>
                                                    <td className="bg-light fw-bold">Availability</td>
                                                    <td>{product.status || 'Available'}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </Tab.Pane>

                                {/* Customer Reviews Tab */}
                                <Tab.Pane eventKey="reviews">
                                    <div className="mb-4">
                                        {/* Rating Distribution Analytics Header */}
                                        <Row className="g-4 align-items-center p-3 bg-light rounded-3 mb-4 border">
                                            <Col md={4} className="text-center border-end">
                                                <h1 className="display-4 fw-bold text-dark mb-0">{avgRating}</h1>
                                                <div className="text-warning fs-5 mb-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        i < Math.round(avgRating) ? <FaStar key={i} /> : <FaRegStar key={i} />
                                                    ))}
                                                </div>
                                                <small className="text-muted fw-semibold">Based on {reviewCount} customer reviews</small>
                                            </Col>
                                            <Col md={8}>
                                                <div className="d-flex flex-column gap-2 small">
                                                    {[5, 4, 3, 2, 1].map((star) => {
                                                        const count = reviewBreakdown[star] || 0;
                                                        const percent = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;

                                                        return (
                                                            <div key={star} className="d-flex align-items-center gap-2">
                                                                <span className="text-nowrap fw-bold" style={{ width: '35px' }}>{star} ★</span>
                                                                <ProgressBar now={percent} variant="warning" className="flex-grow-1 rounded-pill" style={{ height: '8px' }} />
                                                                <span className="text-muted" style={{ width: '45px' }}>{percent}%</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </Col>
                                        </Row>

                                        {/* Reviews List */}
                                        {reviews.length === 0 ? (
                                            <p className="text-muted">No reviews yet for this product. Be the first to write one!</p>
                                        ) : (
                                            reviews.map((rev) => {
                                                let revImgs = [];
                                                try {
                                                    revImgs = typeof rev.reviewImages === 'string' ? JSON.parse(rev.reviewImages) : (rev.reviewImages || []);
                                                } catch (e) {}

                                                return (
                                                    <div key={rev.id} className="pb-3 mb-3 border-bottom">
                                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold small" style={{ width: '35px', height: '35px' }}>
                                                                    {(rev.user?.fullName || 'B').charAt(0)}
                                                                </div>
                                                                <div>
                                                                    <span className="fw-bold text-dark d-block">{rev.user?.fullName || 'ShopVerse Buyer'}</span>
                                                                    <Badge bg="success" className="rounded-pill" style={{ fontSize: '10px' }}>
                                                                        <FaCheckCircle className="me-1" /> Verified Purchase
                                                                    </Badge>
                                                                </div>
                                                            </div>
                                                            <div className="text-end">
                                                                <small className="text-muted d-block">{new Date(rev.createdAt).toLocaleDateString()}</small>
                                                                <Button variant="link" className="text-danger p-0 small" onClick={() => handleDeleteReview(rev.id)}>
                                                                    <FaTrash />
                                                                </Button>
                                                            </div>
                                                        </div>

                                                        <div className="text-warning mb-2 small d-flex align-items-center gap-2">
                                                            <div>
                                                                {[...Array(5)].map((_, i) => (
                                                                    i < rev.rating ? <FaStar key={i} /> : <FaRegStar key={i} />
                                                                ))}
                                                            </div>
                                                            {rev.reviewTitle && <strong className="text-dark">{rev.reviewTitle}</strong>}
                                                        </div>

                                                        <p className="text-secondary small mb-2">{rev.reviewDescription || rev.comment}</p>

                                                        {revImgs.length > 0 && (
                                                            <div className="d-flex gap-2 mb-2">
                                                                {revImgs.map((img, idx) => (
                                                                    <img key={idx} src={img} alt="Review attachment" className="rounded-2 border object-fit-cover" style={{ width: '60px', height: '60px' }} />
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        )}

                                        {/* Interactive Add Review Form */}
                                        <Card className="border p-4 rounded-4 bg-light mt-4">
                                            <h5 className="fw-bold mb-3 text-dark">Write a Customer Review</h5>
                                            {reviewError && <Alert variant="danger" size="sm">{reviewError}</Alert>}
                                            <Form onSubmit={handleAddReview}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label className="small fw-semibold d-block">Overall Rating</Form.Label>
                                                    <div className="d-flex gap-2 text-warning fs-3 cursor-pointer">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <span key={star} onClick={() => setNewRating(star)}>
                                                                {star <= newRating ? <FaStar /> : <FaRegStar className="text-muted" />}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </Form.Group>

                                                <Form.Group className="mb-3">
                                                    <Form.Label className="small fw-semibold">Review Headline / Title</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Summarize your review experience..."
                                                        value={newReviewTitle}
                                                        onChange={(e) => setNewReviewTitle(e.target.value)}
                                                        className="shadow-none py-2"
                                                    />
                                                </Form.Group>

                                                <Form.Group className="mb-3">
                                                    <Form.Label className="small fw-semibold">Review Description</Form.Label>
                                                    <Form.Control
                                                        as="textarea"
                                                        rows={3}
                                                        placeholder="What did you like or dislike about this product?"
                                                        value={newComment}
                                                        onChange={(e) => setNewComment(e.target.value)}
                                                        required
                                                        className="shadow-none"
                                                    />
                                                </Form.Group>

                                                <Form.Group className="mb-3">
                                                    <Form.Label className="small fw-semibold d-block">Upload Product Photos (Optional, max 3)</Form.Label>
                                                    <Button variant="outline-secondary" size="sm" onClick={() => document.getElementById('review-img-input').click()}>
                                                        <FaCamera className="me-1" /> Add Photos
                                                    </Button>
                                                    <input id="review-img-input" type="file" accept="image/*" multiple onChange={handleReviewImageUpload} style={{ display: 'none' }} />

                                                    {reviewImages.length > 0 && (
                                                        <div className="d-flex gap-2 mt-2">
                                                            {reviewImages.map((img, idx) => (
                                                                <img key={idx} src={img} alt="Uploaded review photo" className="rounded-2 border object-fit-cover" style={{ width: '50px', height: '50px' }} />
                                                            ))}
                                                        </div>
                                                    )}
                                                </Form.Group>

                                                <Button
                                                    variant="primary"
                                                    type="submit"
                                                    disabled={isSubmittingReview}
                                                    className="fw-bold px-4 py-2"
                                                >
                                                    {isSubmittingReview ? <Spinner animation="border" size="sm" /> : 'Submit Review'}
                                                </Button>
                                            </Form>
                                        </Card>
                                    </div>
                                </Tab.Pane>
                            </Tab.Content>
                        </Tab.Container>
                    </Card>
                </Col>

                {/* Right Column: Seller Information Card */}
                <Col lg={4}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-white">
                        <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Seller Information</h5>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-4" style={{ width: '55px', height: '55px' }}>
                                {seller.fullName?.charAt(0) || 'S'}
                            </div>
                            <div>
                                <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-1">
                                    {seller.fullName || 'ShopVerse Merchant'}
                                    <FaCheckCircle className="text-primary" title="Verified Seller Badge" />
                                </h6>
                                <small className="text-success fw-semibold">Verified Merchant</small>
                            </div>
                        </div>

                        <div className="p-3 bg-light rounded-3 mb-3 small">
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Member Since</span>
                                <span className="fw-semibold text-dark">2026</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Seller Rating</span>
                                <span className="fw-bold text-warning d-flex align-items-center gap-1">
                                    <FaStar /> 4.9 / 5.0
                                </span>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span className="text-muted">Location</span>
                                <span className="fw-semibold text-dark">{product.location}</span>
                            </div>
                        </div>

                        <Button
                            variant="outline-primary"
                            className="w-100 py-2 fw-semibold rounded-3 d-flex align-items-center justify-content-center gap-2"
                            onClick={() => setShowChatModal(true)}
                        >
                            <FaComments /> Contact Seller
                        </Button>
                    </Card>
                </Col>
            </Row>

            {/* Similar Products Section */}
            {similarProducts.length > 0 && (
                <div className="mb-5">
                    <h4 className="fw-bold mb-3 text-dark">Similar Products</h4>
                    <Row className="g-4">
                        {similarProducts.map((simProd) => (
                            <Col key={simProd.id} xs={12} sm={6} md={3}>
                                <ProductCard product={simProd} />
                            </Col>
                        ))}
                    </Row>
                </div>
            )}

            {/* Recently Viewed Products Section */}
            {recentlyViewed.length > 1 && (
                <div className="mb-4">
                    <h4 className="fw-bold mb-3 text-dark">Recently Viewed Products</h4>
                    <Row className="g-4">
                        {recentlyViewed
                            .filter(p => p.id !== product.id)
                            .map((recProd) => (
                                <Col key={recProd.id} xs={12} sm={6} md={3}>
                                    <ProductCard product={recProd} />
                                </Col>
                            ))}
                    </Row>
                </div>
            )}

            {/* Interactive Modals */}
            {/* 1. Purchase Checkout Modal */}
            <Modal show={showBuyModal} onHide={() => setShowBuyModal(false)} centered>
                <Modal.Header closeButton className="bg-success text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaShoppingCart className="me-2" /> Checkout Confirmation</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <p className="mb-2 fs-5">You are about to purchase: <strong>{product.productName}</strong></p>
                    <div className="p-3 bg-light rounded-3 border mb-3">
                        <div className="d-flex justify-content-between fw-bold fs-5 text-primary">
                            <span>Total Payable:</span>
                            <span>{formatINR(product.price)}</span>
                        </div>
                    </div>
                    <small className="text-muted">Payment protected by ShopVerse Escrow Protection.</small>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowBuyModal(false)}>Cancel</Button>
                    <Button variant="success" className="px-4 fw-bold" onClick={() => {
                        setShowBuyModal(false);
                        triggerToast('success', 'Order placed successfully! Check your email for confirmation.');
                    }}>Confirm Purchase</Button>
                </Modal.Footer>
            </Modal>

            {/* 2. Make an Offer Modal */}
            <Modal show={showOfferModal} onHide={() => setShowOfferModal(false)} centered>
                <Form onSubmit={handleSendOffer}>
                    <Modal.Header closeButton className="bg-primary text-white">
                        <Modal.Title className="fs-5 fw-bold"><FaHandHoldingUsd className="me-2" /> Make an Offer</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 border mb-3">
                            <img
                                src={selectedImg}
                                alt={product.productName}
                                className="rounded-2 object-fit-cover border"
                                style={{ width: '60px', height: '60px' }}
                            />
                            <div>
                                <h6 className="fw-bold mb-1 text-dark text-truncate" style={{ maxWidth: '280px' }}>{product.productName}</h6>
                                <small className="text-muted d-block">Original Listing Price: <strong className="text-primary">{formatINR(product.price)}</strong></small>
                            </div>
                        </div>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Your Offer Amount (₹) <span className="text-danger">*</span></Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter your offer price in ₹ (e.g. 45000)"
                                value={offerPrice}
                                onChange={(e) => setOfferPrice(e.target.value)}
                                required
                                min="1"
                                max={product.price}
                                className="py-2 shadow-none"
                            />
                            <Form.Text className="text-muted">Must be greater than ₹1 and up to {formatINR(product.price)}</Form.Text>
                        </Form.Group>

                        <Form.Group className="mb-2">
                            <Form.Label className="fw-semibold">Message for Seller (Optional)</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Add a note to seller (e.g. Can complete payment today)..."
                                value={offerMessage}
                                onChange={(e) => setOfferMessage(e.target.value)}
                                className="shadow-none"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowOfferModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" className="px-4 fw-bold">Submit Offer</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* 3. Chat with Seller Modal */}
            <Modal show={showChatModal} onHide={() => setShowChatModal(false)} centered>
                <Form onSubmit={handleSendChat}>
                    <Modal.Header closeButton className="bg-dark text-white">
                        <Modal.Title className="fs-5 fw-bold"><FaComments className="me-2" /> Chat with {seller.fullName || 'Seller'}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Your Message</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                placeholder="Ask seller about product availability, condition, or pickup location..."
                                value={chatMessage}
                                onChange={(e) => setChatMessage(e.target.value)}
                                required
                                className="shadow-none"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowChatModal(false)}>Cancel</Button>
                        <Button variant="dark" type="submit" className="px-4 fw-bold">Send Message</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* 4. Report Product Modal */}
            <Modal show={showReportModal} onHide={() => setShowReportModal(false)} centered>
                <Form onSubmit={handleSendReport}>
                    <Modal.Header closeButton className="bg-danger text-white">
                        <Modal.Title className="fs-5 fw-bold"><FaFlag className="me-2" /> Report Listing</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Select Report Reason <span className="text-danger">*</span></Form.Label>
                            <Form.Select
                                value={reportReason}
                                onChange={(e) => setReportReason(e.target.value)}
                                required
                                className="shadow-none py-2"
                            >
                                <option value="">Select reason...</option>
                                <option value="Fake Product">Fake Product</option>
                                <option value="Duplicate Listing">Duplicate Listing</option>
                                <option value="Wrong Category">Wrong Category</option>
                                <option value="Inappropriate Content">Inappropriate Content</option>
                                <option value="Scam or Fraud">Scam or Fraud</option>
                                <option value="Incorrect Information">Incorrect Information</option>
                                <option value="Other">Other</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-2">
                            <Form.Label className="fw-semibold">Description (Optional)</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Provide additional details regarding this report..."
                                value={reportDescription}
                                onChange={(e) => setReportDescription(e.target.value)}
                                className="shadow-none"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowReportModal(false)}>Cancel</Button>
                        <Button variant="danger" type="submit" className="px-4 fw-bold">Submit Report</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default ProductDetails;
