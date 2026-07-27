import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Table,
    Spinner,
    Alert,
    Form,
    InputGroup,
    Nav,
    Modal,
    ProgressBar,
    ListGroup
} from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    FaPlus,
    FaBox,
    FaRupeeSign,
    FaTrashAlt,
    FaEye,
    FaCheckCircle,
    FaExclamationCircle,
    FaLayerGroup,
    FaChartLine,
    FaShoppingBag,
    FaHandHoldingUsd,
    FaComments,
    FaBell,
    FaUserCheck,
    FaSearch,
    FaSlidersH
} from 'react-icons/fa';
import {
    getSellerDashboard,
    getSellerProducts,
    getSellerOrders,
    getSellerOffers,
    updateOfferStatus,
    getSellerAnalytics
} from '../api/sellerApi';
import { deleteProduct, updateProduct } from '../api/productApi';

const Dashboard = () => {
    const navigate = useNavigate();
    const locationState = useLocation().state;

    // Navigation Active Tab State
    const [activeTab, setActiveTab] = useState('overview');

    // Data States
    const [dashboardData, setDashboardData] = useState(null);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [offers, setOffers] = useState([]);
    const [analytics, setAnalytics] = useState(null);

    // UI Loading & Feedback States
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState(locationState?.notification || '');

    // Products Search & Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortOption, setSortOption] = useState('latest');

    // Counter Offer Modal State
    const [showCounterModal, setShowCounterModal] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [counterPriceInput, setCounterPriceInput] = useState('');

    // Chat Message Modal State
    const [showMessagesModal, setShowMessagesModal] = useState(false);

    // Format Currency in Indian Rupees (en-IN, INR)
    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    // Trigger Notification
    const triggerToast = (msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(''), 4000);
    };

    // Load Seller Dashboard Data
    const loadDashboardData = async () => {
        try {
            setLoading(true);
            setError('');

            const [dashRes, prodRes, ordRes, offRes, anaRes] = await Promise.all([
                getSellerDashboard(),
                getSellerProducts({ limit: 50, sort: sortOption, status: statusFilter }),
                getSellerOrders(),
                getSellerOffers(),
                getSellerAnalytics()
            ]);

            if (dashRes.success) setDashboardData(dashRes.data);
            if (prodRes.success) setProducts(prodRes.data || []);
            if (ordRes.success) setOrders(ordRes.data || []);
            if (offRes.success) setOffers(offRes.data || []);
            if (anaRes.success) setAnalytics(anaRes.data);

        } catch (err) {
            console.error('Error loading seller dashboard data:', err);
            setError('Failed to load dashboard data. Please check connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, [statusFilter, sortOption]);

    // Handle Delete Product
    const handleDeleteProduct = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                const res = await deleteProduct(id);
                if (res.success) {
                    triggerToast(`Product "${name}" deleted successfully.`);
                    loadDashboardData();
                }
            } catch (err) {
                console.error('Delete error:', err);
                triggerToast('Failed to delete product.');
            }
        }
    };

    // Handle Mark Product as Sold
    const handleMarkAsSold = async (prod) => {
        try {
            const res = await updateProduct(prod.id, { status: 'Sold' });
            if (res.success) {
                triggerToast(`Product "${prod.productName}" marked as Sold!`);
                loadDashboardData();
            }
        } catch (err) {
            console.error('Mark as sold error:', err);
        }
    };

    // Offer Status Handlers
    const handleRespondToOffer = async (offerId, newStatus, counterVal = null) => {
        try {
            const payload = { status: newStatus };
            if (counterVal) payload.counterPrice = counterVal;

            const res = await updateOfferStatus(offerId, payload);
            if (res.success) {
                triggerToast(`Offer ${newStatus.toLowerCase()} successfully!`);
                setShowCounterModal(false);
                setSelectedOffer(null);
                loadDashboardData();
            }
        } catch (err) {
            console.error('Update offer error:', err);
            triggerToast('Failed to update offer status.');
        }
    };

    const handleOpenCounterModal = (offer) => {
        setSelectedOffer(offer);
        setCounterPriceInput(offer.offeredPrice);
        setShowCounterModal(true);
    };

    // Filter Products Search
    const filteredProducts = products.filter(p =>
        p.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const metrics = dashboardData?.metrics || {};
    const seller = dashboardData?.seller || {};

    return (
        <Container fluid className="py-4 px-lg-5">
            {/* Top Navigation & Profile Header */}
            <Card className="border-0 shadow-sm rounded-4 mb-4 p-3 p-md-4 bg-gradient-primary text-white" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)' }}>
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3 shadow" style={{ width: '65px', height: '65px' }}>
                            {seller.fullName?.charAt(0) || 'S'}
                        </div>
                        <div>
                            <div className="d-flex align-items-center gap-2">
                                <h2 className="fw-bold fs-3 mb-0">Welcome back, {seller.fullName || 'Seller'}!</h2>
                                <FaCheckCircle className="text-warning fs-5" title="Verified ShopVerse Merchant" />
                            </div>
                            <p className="mb-0 opacity-75 small">
                                ShopVerse Merchant Dashboard • {seller.email} • Active Member
                            </p>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <Button
                            variant="warning"
                            onClick={() => navigate('/seller/add-product')}
                            className="fw-bold px-4 py-2 rounded-3 shadow-sm d-flex align-items-center gap-2 text-dark"
                        >
                            <FaPlus /> Add New Product
                        </Button>
                        <Button
                            variant="outline-light"
                            onClick={() => navigate('/profile')}
                            className="fw-semibold px-3 py-2 rounded-3"
                        >
                            <FaUserCheck className="me-1" /> Edit Profile
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Notification Alert Banner */}
            {notification && (
                <Alert variant="success" dismissible onClose={() => setNotification('')} className="shadow-sm mb-4">
                    <FaCheckCircle className="me-2 fs-5" /> {notification}
                </Alert>
            )}

            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationCircle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* Dashboard Overview 8 Metric Cards Grid */}
            <Row className="g-3 mb-4">
                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Total Listings</small>
                                <h3 className="fw-bold text-dark mb-0 mt-1">{metrics.totalProducts || 0}</h3>
                            </div>
                            <div className="bg-primary-subtle text-primary rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaBox className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Active Products</small>
                                <h3 className="fw-bold text-success mb-0 mt-1">{metrics.activeProducts || 0}</h3>
                            </div>
                            <div className="bg-success-subtle text-success rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaCheckCircle className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Draft Items</small>
                                <h3 className="fw-bold text-warning mb-0 mt-1">{metrics.draftProducts || 0}</h3>
                            </div>
                            <div className="bg-warning-subtle text-warning rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaLayerGroup className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Total Earnings (₹)</small>
                                <h3 className="fw-bold text-primary mb-0 mt-1">{formatINR(metrics.totalEarnings)}</h3>
                            </div>
                            <div className="bg-info-subtle text-info rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaRupeeSign className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Pending Offers</small>
                                <h3 className="fw-bold text-danger mb-0 mt-1">{metrics.pendingOffers || 0}</h3>
                            </div>
                            <div className="bg-danger-subtle text-danger rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaHandHoldingUsd className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Total Orders</small>
                                <h3 className="fw-bold text-dark mb-0 mt-1">{metrics.totalOrders || 0}</h3>
                            </div>
                            <div className="bg-secondary-subtle text-secondary rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaShoppingBag className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Product Views</small>
                                <h3 className="fw-bold text-info mb-0 mt-1">{metrics.totalViews || 0}</h3>
                            </div>
                            <div className="bg-primary-subtle text-primary rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaEye className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Sold Items</small>
                                <h3 className="fw-bold text-secondary mb-0 mt-1">{metrics.soldProducts || 0}</h3>
                            </div>
                            <div className="bg-secondary-subtle text-dark rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaCheckCircle className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Quick Action Navigation Bar */}
            <Card className="border-0 shadow-sm rounded-4 p-2 mb-4 bg-white">
                <Nav variant="pills" className="nav-fill fw-bold gap-2">
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'overview'}
                            onClick={() => setActiveTab('overview')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaChartLine className="me-1" /> Overview
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'products'}
                            onClick={() => setActiveTab('products')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaBox className="me-1" /> My Products ({products.length})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'orders'}
                            onClick={() => setActiveTab('orders')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaShoppingBag className="me-1" /> Orders ({orders.length})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'offers'}
                            onClick={() => setActiveTab('offers')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaHandHoldingUsd className="me-1" /> Offers ({offers.length})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'analytics'}
                            onClick={() => setActiveTab('analytics')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaSlidersH className="me-1" /> Analytics
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'notifications'}
                            onClick={() => setActiveTab('notifications')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaBell className="me-1" /> Notifications
                        </Nav.Link>
                    </Nav.Item>
                </Nav>
            </Card>

            {/* Tab 1: Dashboard Overview Tab Content */}
            {activeTab === 'overview' && (
                <Row className="g-4 mb-4">
                    {/* Quick Actions Panel */}
                    <Col lg={8}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Quick Actions</h5>
                            <Row className="g-3">
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-primary"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => navigate('/seller/add-product')}
                                    >
                                        <FaPlus className="fs-3" />
                                        <span>Add New Product</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-success"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => setActiveTab('products')}
                                    >
                                        <FaBox className="fs-3" />
                                        <span>View My Products</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-info"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => setActiveTab('orders')}
                                    >
                                        <FaShoppingBag className="fs-3" />
                                        <span>View Orders</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-warning"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2 text-dark"
                                        onClick={() => setActiveTab('offers')}
                                    >
                                        <FaHandHoldingUsd className="fs-3" />
                                        <span>View Offers</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-secondary"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => setShowMessagesModal(true)}
                                    >
                                        <FaComments className="fs-3" />
                                        <span>View Messages</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-dark"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => navigate('/profile')}
                                    >
                                        <FaUserCheck className="fs-3" />
                                        <span>Edit Profile</span>
                                    </Button>
                                </Col>
                            </Row>
                        </Card>
                    </Col>

                    {/* Notification Feed Preview */}
                    <Col lg={4}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark d-flex align-items-center justify-content-between border-bottom pb-2">
                                <span>Recent Notifications</span>
                                <Badge bg="danger" className="rounded-pill">New</Badge>
                            </h5>
                            <ListGroup variant="flush" className="small">
                                <ListGroup.Item className="px-0 py-2 border-0">
                                    <div className="d-flex align-items-start gap-2">
                                        <FaShoppingBag className="text-success mt-1" />
                                        <div>
                                            <div className="fw-bold text-dark">New Order Received</div>
                                            <span className="text-muted">Order for iPhone 15 Pro Max confirmed.</span>
                                        </div>
                                    </div>
                                </ListGroup.Item>
                                <ListGroup.Item className="px-0 py-2 border-0">
                                    <div className="d-flex align-items-start gap-2">
                                        <FaHandHoldingUsd className="text-warning mt-1" />
                                        <div>
                                            <div className="fw-bold text-dark">New Offer Received</div>
                                            <span className="text-muted">Rohan Sharma offered ₹60,000.</span>
                                        </div>
                                    </div>
                                </ListGroup.Item>
                                <ListGroup.Item className="px-0 py-2 border-0">
                                    <div className="d-flex align-items-start gap-2">
                                        <FaComments className="text-primary mt-1" />
                                        <div>
                                            <div className="fw-bold text-dark">Buyer Message</div>
                                            <span className="text-muted">Priya Singh: Is warranty applicable?</span>
                                        </div>
                                    </div>
                                </ListGroup.Item>
                            </ListGroup>
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Tab 2: My Products Management Table */}
            {activeTab === 'products' && (
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                    <Card.Header className="bg-white p-3 p-md-4 border-bottom">
                        <Row className="g-3 align-items-center">
                            <Col md={5}>
                                <InputGroup>
                                    <InputGroup.Text className="bg-light border-end-0">
                                        <FaSearch className="text-muted" />
                                    </InputGroup.Text>
                                    <Form.Control
                                        type="text"
                                        placeholder="Search product name or city..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="border-start-0 shadow-none py-2"
                                    />
                                </InputGroup>
                            </Col>
                            <Col md={4}>
                                <Form.Select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="shadow-none py-2"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="Published">Published</option>
                                    <option value="Draft">Draft</option>
                                    <option value="Sold">Sold</option>
                                </Form.Select>
                            </Col>
                            <Col md={3} className="text-md-end">
                                <Button variant="primary" onClick={() => navigate('/seller/add-product')} className="fw-bold px-3 py-2 rounded-3 w-100 w-md-auto">
                                    <FaPlus className="me-1" /> Add Product
                                </Button>
                            </Col>
                        </Row>
                    </Card.Header>
                    <Card.Body className="p-0">
                        {loading ? (
                            <div className="text-center py-5">
                                <Spinner animation="border" variant="primary" />
                                <p className="mt-2 text-muted fw-semibold">Loading listed products...</p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="text-center py-5">
                                <FaBox className="display-4 text-muted opacity-50 mb-3" />
                                <h5 className="fw-bold">No Products Found</h5>
                                <p className="text-muted">No products matching current filter criteria.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <Table hover align="middle" className="mb-0">
                                    <thead className="table-light small text-secondary fw-semibold">
                                        <tr>
                                            <th className="ps-4">Product Details</th>
                                            <th>Category</th>
                                            <th>Price (₹)</th>
                                            <th>Stock</th>
                                            <th>Status</th>
                                            <th>Views</th>
                                            <th>Date Posted</th>
                                            <th className="text-end pe-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredProducts.map((prod) => {
                                            let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&auto=format&fit=crop&q=80';
                                            try {
                                                const parsed = typeof prod.productImages === 'string' ? JSON.parse(prod.productImages) : prod.productImages;
                                                if (parsed && parsed.length > 0) mainImg = parsed[0];
                                            } catch (e) {}

                                            return (
                                                <tr key={prod.id}>
                                                    <td className="ps-4 py-3">
                                                        <div className="d-flex align-items-center gap-3">
                                                            <img
                                                                src={mainImg}
                                                                alt={prod.productName}
                                                                className="rounded-3 object-fit-cover border"
                                                                style={{ width: '55px', height: '55px', objectFit: 'cover' }}
                                                            />
                                                            <div>
                                                                <div className="fw-bold text-dark text-truncate" style={{ maxWidth: '240px' }} title={prod.productName}>
                                                                    {prod.productName}
                                                                </div>
                                                                <small className="text-muted">{prod.location}</small>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <Badge bg="light" className="text-primary border">
                                                            {prod.category?.categoryName || 'General'}
                                                        </Badge>
                                                    </td>
                                                    <td className="fw-bold text-dark">
                                                        {formatINR(prod.price)}
                                                    </td>
                                                    <td className="fw-semibold">{prod.quantity || 1}</td>
                                                    <td>
                                                        <Badge bg={prod.status === 'Draft' ? 'secondary' : prod.status === 'Sold' ? 'dark' : 'success'}>
                                                            {prod.status || 'Published'}
                                                        </Badge>
                                                    </td>
                                                    <td className="text-muted small">
                                                        <FaEye className="me-1 text-primary" /> {prod.viewsCount || 0}
                                                    </td>
                                                    <td className="text-muted small">
                                                        {new Date(prod.createdAt).toLocaleDateString('en-IN')}
                                                    </td>
                                                    <td className="text-end pe-4">
                                                        <div className="d-flex justify-content-end gap-1">
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => navigate(`/products/${prod.id}`)}
                                                                title="View Product"
                                                            >
                                                                <FaEye />
                                                            </Button>
                                                            {prod.status !== 'Sold' && (
                                                                <Button
                                                                    variant="outline-success"
                                                                    size="sm"
                                                                    onClick={() => handleMarkAsSold(prod)}
                                                                    title="Mark as Sold"
                                                                >
                                                                    <FaCheckCircle />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => handleDeleteProduct(prod.id, prod.productName)}
                                                                title="Delete Product"
                                                            >
                                                                <FaTrashAlt />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}

            {/* Tab 3: Orders Section */}
            {activeTab === 'orders' && (
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                    <Card.Header className="bg-white p-4 border-bottom">
                        <h5 className="fw-bold mb-0 text-dark">Orders & Fulfillment</h5>
                    </Card.Header>
                    <Card.Body className="p-0">
                        {orders.length === 0 ? (
                            <div className="text-center py-5">
                                <FaShoppingBag className="display-4 text-muted opacity-50 mb-3" />
                                <h5 className="fw-bold">No Orders Placed Yet</h5>
                                <p className="text-muted">Orders placed for your listed products will appear here.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <Table hover align="middle" className="mb-0">
                                    <thead className="table-light small text-secondary fw-semibold">
                                        <tr>
                                            <th className="ps-4">Buyer Name</th>
                                            <th>Product Name</th>
                                            <th>Order Date</th>
                                            <th>Amount (₹)</th>
                                            <th>Payment Status</th>
                                            <th>Delivery Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((ord) => (
                                            <tr key={ord.id}>
                                                <td className="ps-4 py-3 fw-bold text-dark">
                                                    {ord.buyer?.fullName || 'Buyer Customer'}
                                                </td>
                                                <td className="fw-semibold text-primary">
                                                    {ord.product?.productName || 'ShopVerse Item'}
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                                                </td>
                                                <td className="fw-bold text-dark">
                                                    {formatINR(ord.amount)}
                                                </td>
                                                <td>
                                                    <Badge bg={ord.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                                                        {ord.paymentStatus}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <Badge bg={ord.deliveryStatus === 'Delivered' ? 'success' : 'info'}>
                                                        {ord.deliveryStatus}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}

            {/* Tab 4: Offers Management Section */}
            {activeTab === 'offers' && (
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                    <Card.Header className="bg-white p-4 border-bottom">
                        <h5 className="fw-bold mb-0 text-dark">Buyer Price Offers</h5>
                    </Card.Header>
                    <Card.Body className="p-0">
                        {offers.length === 0 ? (
                            <div className="text-center py-5">
                                <FaHandHoldingUsd className="display-4 text-muted opacity-50 mb-3" />
                                <h5 className="fw-bold">No Buyer Offers Received</h5>
                                <p className="text-muted">Price offers sent by interested buyers will be displayed here.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <Table hover align="middle" className="mb-0">
                                    <thead className="table-light small text-secondary fw-semibold">
                                        <tr>
                                            <th className="ps-4">Buyer Name</th>
                                            <th>Product Name</th>
                                            <th>Listed Price (₹)</th>
                                            <th>Offered Price (₹)</th>
                                            <th>Offer Status</th>
                                            <th className="text-end pe-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {offers.map((off) => (
                                            <tr key={off.id}>
                                                <td className="ps-4 py-3 fw-bold text-dark">
                                                    {off.buyer?.fullName || 'Interested Buyer'}
                                                </td>
                                                <td className="fw-semibold text-primary">
                                                    {off.product?.productName || 'ShopVerse Product'}
                                                </td>
                                                <td className="text-muted text-decoration-line-through small">
                                                    {formatINR(off.product?.price || 0)}
                                                </td>
                                                <td className="fw-bold text-success fs-6">
                                                    {formatINR(off.offeredPrice)}
                                                </td>
                                                <td>
                                                    <Badge bg={off.status === 'Accepted' ? 'success' : off.status === 'Rejected' ? 'danger' : 'warning'}>
                                                        {off.status}
                                                    </Badge>
                                                </td>
                                                <td className="text-end pe-4">
                                                    {off.status === 'Pending' ? (
                                                        <div className="d-flex justify-content-end gap-2">
                                                            <Button
                                                                variant="success"
                                                                size="sm"
                                                                onClick={() => handleRespondToOffer(off.id, 'Accepted')}
                                                            >
                                                                Accept
                                                            </Button>
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => handleOpenCounterModal(off)}
                                                            >
                                                                Counter
                                                            </Button>
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => handleRespondToOffer(off.id, 'Rejected')}
                                                            >
                                                                Reject
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <small className="text-muted">Responded</small>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}

            {/* Tab 5: Sales & Revenue Analytics Section */}
            {activeTab === 'analytics' && (
                <Row className="g-4 mb-4">
                    <Col lg={8}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Monthly Sales Performance & Revenue (₹)</h5>
                            {analytics?.monthlyAnalytics ? (
                                <div className="d-flex flex-column gap-3 py-2">
                                    {analytics.monthlyAnalytics.map((item, idx) => (
                                        <div key={idx}>
                                            <div className="d-flex justify-content-between mb-1 small fw-bold">
                                                <span>{item.month}</span>
                                                <span className="text-primary">{formatINR(item.earnings)} ({item.sales} sales)</span>
                                            </div>
                                            <ProgressBar now={(item.earnings / 500000) * 100} variant="primary" style={{ height: '10px' }} className="rounded-pill" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted">Loading analytics...</p>
                            )}
                        </Card>
                    </Col>

                    <Col lg={4}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Top Category Distribution</h5>
                            {analytics?.topCategories ? (
                                <div className="d-flex flex-column gap-3">
                                    {analytics.topCategories.map((cat, idx) => (
                                        <div key={idx}>
                                            <div className="d-flex justify-content-between mb-1 small">
                                                <span className="fw-bold">{cat.name}</span>
                                                <span className="text-muted">{cat.percentage}%</span>
                                            </div>
                                            <ProgressBar now={cat.percentage} variant={idx % 2 === 0 ? 'success' : 'info'} style={{ height: '8px' }} className="rounded-pill" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted">Loading category metrics...</p>
                            )}
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Tab 6: Notifications Center Tab */}
            {activeTab === 'notifications' && (
                <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                    <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Seller Notification Center</h5>
                    <ListGroup variant="flush">
                        <ListGroup.Item className="py-3">
                            <div className="d-flex align-items-center gap-3">
                                <FaShoppingBag className="text-success fs-4" />
                                <div>
                                    <h6 className="fw-bold mb-0">New Order Received</h6>
                                    <small className="text-muted">Order #1042 for iPhone 15 Pro Max. Payment confirmed in ₹1,34,900.</small>
                                </div>
                                <small className="text-muted ms-auto">10m ago</small>
                            </div>
                        </ListGroup.Item>
                        <ListGroup.Item className="py-3">
                            <div className="d-flex align-items-center gap-3">
                                <FaHandHoldingUsd className="text-warning fs-4" />
                                <div>
                                    <h6 className="fw-bold mb-0">New Buyer Price Offer</h6>
                                    <small className="text-muted">Rohan Sharma sent an offer of ₹65,000 for Samsung Galaxy S24 Ultra.</small>
                                </div>
                                <small className="text-muted ms-auto">1h ago</small>
                            </div>
                        </ListGroup.Item>
                    </ListGroup>
                </Card>
            )}

            {/* Counter Offer Modal */}
            <Modal show={showCounterModal} onHide={() => setShowCounterModal(false)} centered>
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaExchangeAlt className="me-2" /> Send Counter Offer</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <p className="mb-2">Original Offer Amount: <strong>{formatINR(selectedOffer?.offeredPrice)}</strong></p>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Your Counter Offer Amount (₹)</Form.Label>
                        <Form.Control
                            type="number"
                            placeholder="Enter counter price in ₹"
                            value={counterPriceInput}
                            onChange={(e) => setCounterPriceInput(e.target.value)}
                            required
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCounterModal(false)}>Cancel</Button>
                    <Button
                        variant="primary"
                        className="px-4 fw-bold"
                        onClick={() => handleRespondToOffer(selectedOffer.id, 'Countered', counterPriceInput)}
                    >
                        Send Counter Offer
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Seller Messages Modal */}
            <Modal show={showMessagesModal} onHide={() => setShowMessagesModal(false)} centered>
                <Modal.Header closeButton className="bg-dark text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaComments className="me-2" /> Buyer Messages</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <p className="text-muted mb-0">No unread buyer messages at the moment.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowMessagesModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default Dashboard;
