import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Form,
    InputGroup,
    Spinner,
    Alert,
    Modal,
    Pagination,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaHeart,
    FaTrash,
    FaShoppingBag,
    FaTag,
    FaMapMarkerAlt,
    FaCheckCircle,
    FaSearch,
    FaFilter,
    FaSortAmountDown,
    FaComments,
    FaHandHoldingUsd,
    FaEye,
    FaClock,
    FaUserCheck,
    FaRupeeSign,
    FaArrowRight,
    FaBoxes
} from 'react-icons/fa';
import { getBuyerWishlist, removeFromWishlistApi } from '../api/buyerApi';
import { getCategories } from '../api/categoryApi';

const Wishlist = () => {
    const navigate = useNavigate();

    // Data States
    const [wishlistItems, setWishlistItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search, Filter & Sort States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortOption, setSortOption] = useState('latest');

    // Pagination States
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    // Modals
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [showChatModal, setShowChatModal] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null);
    const [offerPriceInput, setOfferPriceInput] = useState('');

    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Load Categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await getCategories();
                if (res.success && res.data) {
                    setCategories(res.data);
                }
            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };
        fetchCategories();
    }, []);

    // Load Wishlist Data
    const loadWishlistData = async () => {
        try {
            setLoading(true);
            const params = {
                search: searchQuery,
                categoryId: selectedCategory,
                sort: sortOption
            };
            const res = await getBuyerWishlist(params);
            if (res.success) {
                setWishlistItems(res.data || []);
            }
        } catch (err) {
            console.error('Error loading wishlist:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadWishlistData();
    }, [searchQuery, selectedCategory, sortOption]);

    // Handle Remove Item
    const handleRemoveItem = async (id, name) => {
        try {
            const res = await removeFromWishlistApi(id);
            if (res.success) {
                setWishlistItems((prev) => prev.filter((item) => item.wishlistId !== id && item.id !== id));
                triggerToast(`"${name}" removed from Wishlist.`);
            }
        } catch (err) {
            console.error('Error removing item from wishlist:', err);
        }
    };

    // Pagination calculations
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentWishlistItems = wishlistItems.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(wishlistItems.length / itemsPerPage) || 1;

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaHeart className="text-danger" /> My Saved Wishlist
                    </h1>
                    <p className="text-muted mb-0">Manage your saved products, make offers, or purchase directly</p>
                </div>
                <Badge bg="danger" className="fs-6 px-3 py-2 rounded-pill shadow-sm align-self-start align-self-md-center">
                    {wishlistItems.length} Saved Items
                </Badge>
            </div>

            {/* Filter, Search & Sort Control Bar */}
            <Card className="border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
                <Row className="g-3 align-items-center">
                    {/* Search Bar */}
                    <Col lg={5}>
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-end-0">
                                <FaSearch className="text-muted" />
                            </InputGroup.Text>
                            <Form.Control
                                type="text"
                                placeholder="Search wishlist products by name or seller..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border-start-0 shadow-none py-2"
                            />
                        </InputGroup>
                    </Col>

                    {/* Category Filter */}
                    <Col md={6} lg={4}>
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-end-0">
                                <FaFilter className="text-muted" />
                            </InputGroup.Text>
                            <Form.Select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="border-start-0 shadow-none py-2"
                            >
                                <option value="all">All Categories</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.categoryName}
                                    </option>
                                ))}
                            </Form.Select>
                        </InputGroup>
                    </Col>

                    {/* Sort Selector */}
                    <Col md={6} lg={3}>
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-end-0">
                                <FaSortAmountDown className="text-muted" />
                            </InputGroup.Text>
                            <Form.Select
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value)}
                                className="border-start-0 shadow-none py-2"
                            >
                                <option value="latest">Recently Added</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                            </Form.Select>
                        </InputGroup>
                    </Col>
                </Row>
            </Card>

            {/* Main Content Area */}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="danger" />
                    <p className="mt-2 text-muted fw-semibold">Loading your saved wishlist...</p>
                </div>
            ) : wishlistItems.length === 0 ? (
                /* Empty Wishlist Illustration */
                <Card className="border-0 shadow-sm rounded-4 p-5 text-center my-4 bg-white">
                    <div className="py-4">
                        <div className="bg-danger-subtle text-danger rounded-circle d-inline-flex p-4 mb-3">
                            <FaHeart className="display-3" />
                        </div>
                        <h3 className="fw-bold text-dark">Your Wishlist is Empty!</h3>
                        <p className="text-muted max-w-md mx-auto mb-4">
                            You haven't saved any items to your wishlist yet. Explore products and click the heart icon on any item to save it here!
                        </p>
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={() => navigate('/products')}
                            className="px-4 py-3 fw-bold rounded-3 shadow-sm d-inline-flex align-items-center gap-2"
                        >
                            <FaShoppingBag /> Browse Products <FaArrowRight />
                        </Button>
                    </div>
                </Card>
            ) : (
                <>
                    {/* Wishlist Cards Grid */}
                    <Row className="g-4 mb-4">
                        {currentWishlistItems.map((product) => {
                            let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                            try {
                                const parsed = typeof product.productImages === 'string'
                                    ? JSON.parse(product.productImages)
                                    : product.productImages;
                                if (parsed && parsed.length > 0) mainImg = parsed[0];
                            } catch (e) {}

                            return (
                                <Col key={product.wishlistId || product.id} xs={12} sm={6} lg={4} xl={3}>
                                    <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden product-card">
                                        <div className="position-relative" style={{ height: '200px', overflow: 'hidden' }}>
                                            <Badge
                                                bg={product.productCondition === 'New' ? 'success' : 'warning'}
                                                className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill shadow-sm fw-semibold z-2"
                                            >
                                                {product.productCondition || 'New'}
                                            </Badge>

                                            <Button
                                                variant="light"
                                                className="position-absolute top-0 end-0 m-3 rounded-circle p-2 shadow-sm z-2"
                                                onClick={() => handleRemoveItem(product.wishlistId || product.id, product.productName)}
                                                title="Remove from Wishlist"
                                            >
                                                <FaTrash className="text-danger fs-6" />
                                            </Button>

                                            <Card.Img
                                                variant="top"
                                                src={mainImg}
                                                alt={product.productName}
                                                className="w-100 h-100 object-fit-cover cursor-pointer"
                                                onClick={() => navigate(`/products/${product.id}`)}
                                            />
                                        </div>

                                        <Card.Body className="d-flex flex-column justify-content-between p-3">
                                            <div>
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <Badge bg="light" className="text-primary border px-2 py-1 rounded-2">
                                                        <FaTag className="me-1 fs-7" />
                                                        {product.category?.categoryName || 'General'}
                                                    </Badge>
                                                    <small className="text-muted d-flex align-items-center gap-1">
                                                        <FaMapMarkerAlt className="text-danger fs-7" />
                                                        {product.location}
                                                    </small>
                                                </div>

                                                <Card.Title
                                                    className="fw-bold fs-6 mb-2 text-dark text-truncate cursor-pointer"
                                                    title={product.productName}
                                                    onClick={() => navigate(`/products/${product.id}`)}
                                                >
                                                    {product.productName}
                                                </Card.Title>

                                                <div className="fs-5 fw-bold text-primary mb-2">
                                                    {formatINR(product.price)}
                                                </div>

                                                {/* Seller Meta */}
                                                <div className="d-flex align-items-center justify-content-between border-top pt-2 mb-3">
                                                    <div className="d-flex align-items-center gap-1 text-truncate">
                                                        <FaUserCheck className="text-success fs-7" />
                                                        <small className="fw-semibold text-secondary text-truncate">
                                                            {product.seller?.fullName || 'ShopVerse Merchant'}
                                                        </small>
                                                        <FaCheckCircle className="text-primary fs-7" />
                                                    </div>
                                                    <small className="text-muted">
                                                        <FaClock className="me-1" />
                                                        {new Date(product.addedToWishlistAt || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                                    </small>
                                                </div>
                                            </div>

                                            {/* Action Buttons Suite */}
                                            <div className="d-flex flex-column gap-2">
                                                <div className="d-flex gap-2">
                                                    <Button
                                                        variant="success"
                                                        size="sm"
                                                        className="w-100 fw-bold rounded-3"
                                                        onClick={() => {
                                                            setActiveProduct(product);
                                                            setShowBuyModal(true);
                                                        }}
                                                    >
                                                        Buy Now
                                                    </Button>
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="w-100 fw-semibold rounded-3"
                                                        onClick={() => {
                                                            setActiveProduct(product);
                                                            setOfferPriceInput(product.price);
                                                            setShowOfferModal(true);
                                                        }}
                                                    >
                                                        Offer
                                                    </Button>
                                                </div>
                                                <div className="d-flex gap-2">
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        className="w-100 fw-semibold rounded-3"
                                                        onClick={() => {
                                                            setActiveProduct(product);
                                                            setShowChatModal(true);
                                                        }}
                                                    >
                                                        <FaComments /> Chat
                                                    </Button>
                                                    <Button
                                                        variant="outline-dark"
                                                        size="sm"
                                                        className="w-100 fw-semibold rounded-3"
                                                        onClick={() => navigate(`/products/${product.id}`)}
                                                    >
                                                        <FaEye /> View
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="d-flex justify-content-center my-4">
                            <Pagination className="shadow-sm rounded-pill overflow-hidden">
                                <Pagination.Prev
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage((prev) => prev - 1)}
                                />
                                {[...Array(totalPages)].map((_, idx) => (
                                    <Pagination.Item
                                        key={idx + 1}
                                        active={idx + 1 === currentPage}
                                        onClick={() => setCurrentPage(idx + 1)}
                                    >
                                        {idx + 1}
                                    </Pagination.Item>
                                ))}
                                <Pagination.Next
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage((prev) => prev + 1)}
                                />
                            </Pagination>
                        </div>
                    )}
                </>
            )}

            {/* Buy Now Modal */}
            <Modal show={showBuyModal} onHide={() => setShowBuyModal(false)} centered>
                <Modal.Header closeButton className="bg-success text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaShoppingBag className="me-2" /> Purchase Checkout</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <h5>{activeProduct?.productName}</h5>
                    <p className="fs-4 fw-bold text-success mb-2">{formatINR(activeProduct?.price)}</p>
                    <p className="text-muted small mb-0">Proceeding will initiate instant order placement with secure payment.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowBuyModal(false)}>Cancel</Button>
                    <Button variant="success" onClick={() => { setShowBuyModal(false); triggerToast('Order placed successfully!'); }}>
                        Confirm Purchase
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Make an Offer Modal */}
            <Modal show={showOfferModal} onHide={() => setShowOfferModal(false)} centered>
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaHandHoldingUsd className="me-2" /> Make an Offer</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <h6>Item: {activeProduct?.productName}</h6>
                    <p className="text-muted small">Listed Price: <strong>{formatINR(activeProduct?.price)}</strong></p>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Your Offered Price (₹)</Form.Label>
                        <Form.Control
                            type="number"
                            placeholder="Enter amount in ₹"
                            value={offerPriceInput}
                            onChange={(e) => setOfferPriceInput(e.target.value)}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowOfferModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={() => { setShowOfferModal(false); triggerToast('Price offer sent to seller!'); }}>
                        Send Offer
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Chat with Seller Modal */}
            <Modal show={showChatModal} onHide={() => setShowChatModal(false)} centered>
                <Modal.Header closeButton className="bg-dark text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaComments className="me-2" /> Chat with {activeProduct?.seller?.fullName || 'Seller'}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <Form.Control as="textarea" rows={3} placeholder="Write message regarding this item..." />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowChatModal(false)}>Cancel</Button>
                    <Button variant="dark" onClick={() => { setShowChatModal(false); triggerToast('Message sent to seller!'); }}>
                        Send Message
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={3500} autohide bg="success" className="text-white">
                    <Toast.Header closeButton={false} className="bg-success text-white fw-bold">
                        <FaCheckCircle className="me-2" /> ShopVerse Notification
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default Wishlist;
