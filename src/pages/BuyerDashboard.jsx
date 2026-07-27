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
    ListGroup,
    ProgressBar
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaShoppingBag,
    FaHeart,
    FaHistory,
    FaBell,
    FaUserCheck,
    FaSearch,
    FaRupeeSign,
    FaCheckCircle,
    FaTruck,
    FaBoxOpen,
    FaComments,
    FaTrashAlt,
    FaEye,
    FaDownload,
    FaStar,
    FaTimesCircle,
    FaMapMarkerAlt,
    FaExclamationCircle,
    FaTag,
    FaCalendarAlt,
    FaPaperPlane,
    FaArrowRight,
    FaLayerGroup
} from 'react-icons/fa';
import {
    getBuyerDashboard,
    getBuyerOrders,
    getBuyerWishlist,
    removeFromWishlistApi,
    getRecentProducts,
    getNotifications
} from '../api/buyerApi';

const BuyerDashboard = () => {
    const navigate = useNavigate();

    // Active Navigation Tab
    const [activeTab, setActiveTab] = useState('overview');

    // Data States
    const [dashboardData, setDashboardData] = useState(null);
    const [orders, setOrders] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [recentProducts, setRecentProducts] = useState([]);
    const [notifications, setNotifications] = useState([]);

    // UI Loading & Feedback
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toastMsg, setToastMsg] = useState('');

    // Search & Filter
    const [orderSearch, setOrderSearch] = useState('');
    const [orderStatusFilter, setOrderStatusFilter] = useState('all');

    // Modals
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [showTrackModal, setShowTrackModal] = useState(false);
    const [showChatModal, setShowChatModal] = useState(false);
    const [selectedSeller, setSelectedSeller] = useState('');

    // Format INR Currency
    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    const showToast = (msg) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 4000);
    };

    // Load Dashboard Data
    const loadBuyerData = async () => {
        try {
            setLoading(true);
            setError('');

            const [dashRes, ordRes, wishRes, recRes, notiRes] = await Promise.all([
                getBuyerDashboard(),
                getBuyerOrders(),
                getBuyerWishlist(),
                getRecentProducts(),
                getNotifications()
            ]);

            if (dashRes.success) setDashboardData(dashRes.data);
            if (ordRes.success) setOrders(ordRes.data || []);
            if (wishRes.success) setWishlist(wishRes.data || []);
            if (recRes.success) setRecentProducts(recRes.data || []);
            if (notiRes.success) setNotifications(notiRes.data || []);

        } catch (err) {
            console.error('Error loading buyer dashboard:', err);
            setError('Failed to load buyer data. Please try refreshing.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBuyerData();
    }, []);

    // Remove item from wishlist
    const handleRemoveWishlist = async (id, name) => {
        try {
            const res = await removeFromWishlistApi(id);
            if (res.success) {
                setWishlist((prev) => prev.filter((p) => p.id !== id));
                showToast(`"${name}" removed from Wishlist.`);
            }
        } catch (err) {
            console.error('Remove wishlist error:', err);
        }
    };

    // Filtered Orders
    const filteredOrders = orders.filter((ord) => {
        const matchesSearch =
            ord.product?.productName?.toLowerCase().includes(orderSearch.toLowerCase()) ||
            ord.seller?.fullName?.toLowerCase().includes(orderSearch.toLowerCase());
        const matchesStatus =
            orderStatusFilter === 'all' || ord.deliveryStatus === orderStatusFilter;
        return matchesSearch && matchesStatus;
    });

    const metrics = dashboardData?.metrics || {};
    const buyer = dashboardData?.buyer || {};

    return (
        <Container fluid className="py-4 px-lg-5">
            {/* Top Banner Header */}
            <Card
                className="border-0 shadow-sm rounded-4 mb-4 p-3 p-md-4 text-white"
                style={{ background: 'linear-gradient(135deg, #198754 0%, #146c43 100%)' }}
            >
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    <div className="d-flex align-items-center gap-3">
                        <div
                            className="bg-white text-success rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3 shadow"
                            style={{ width: '65px', height: '65px' }}
                        >
                            {buyer.fullName?.charAt(0) || 'B'}
                        </div>
                        <div>
                            <div className="d-flex align-items-center gap-2">
                                <h2 className="fw-bold fs-3 mb-0">Welcome back, {buyer.fullName || 'Buyer'}!</h2>
                                <FaCheckCircle className="text-warning fs-5" title="Verified Buyer" />
                            </div>
                            <p className="mb-0 opacity-75 small">
                                ShopVerse Shopper Dashboard • {buyer.email} • Premier Buyer
                            </p>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <Button
                            variant="warning"
                            onClick={() => navigate('/products')}
                            className="fw-bold px-4 py-2 rounded-3 shadow-sm d-flex align-items-center gap-2 text-dark"
                        >
                            <FaShoppingBag /> Browse Products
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

            {/* Notification Alert Toast Banner */}
            {toastMsg && (
                <Alert variant="success" dismissible onClose={() => setToastMsg('')} className="shadow-sm mb-4">
                    <FaCheckCircle className="me-2 fs-5" /> {toastMsg}
                </Alert>
            )}

            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationCircle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* 8 Metric Cards Grid */}
            <Row className="g-3 mb-4">
                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Total Orders</small>
                                <h3 className="fw-bold text-dark mb-0 mt-1">{metrics.totalOrders || 0}</h3>
                            </div>
                            <div className="bg-success-subtle text-success rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaShoppingBag className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Total Purchases (₹)</small>
                                <h3 className="fw-bold text-primary mb-0 mt-1">{formatINR(metrics.totalPurchases)}</h3>
                            </div>
                            <div className="bg-primary-subtle text-primary rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaRupeeSign className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Wishlist Count</small>
                                <h3 className="fw-bold text-danger mb-0 mt-1">{metrics.wishlistCount || 0}</h3>
                            </div>
                            <div className="bg-danger-subtle text-danger rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaHeart className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Pending Orders</small>
                                <h3 className="fw-bold text-warning mb-0 mt-1">{metrics.pendingOrders || 0}</h3>
                            </div>
                            <div className="bg-warning-subtle text-warning rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaTruck className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Completed Orders</small>
                                <h3 className="fw-bold text-success mb-0 mt-1">{metrics.completedOrders || 0}</h3>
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
                                <small className="text-muted fw-semibold">Saved Products</small>
                                <h3 className="fw-bold text-info mb-0 mt-1">{metrics.savedProducts || 0}</h3>
                            </div>
                            <div className="bg-info-subtle text-info rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaTag className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Recently Viewed</small>
                                <h3 className="fw-bold text-secondary mb-0 mt-1">{metrics.recentlyViewedCount || 0}</h3>
                            </div>
                            <div className="bg-secondary-subtle text-secondary rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaHistory className="fs-5" />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={6} md={3} xl={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <Card.Body className="p-0 d-flex align-items-center justify-content-between">
                            <div>
                                <small className="text-muted fw-semibold">Notifications</small>
                                <h3 className="fw-bold text-danger mb-0 mt-1">{metrics.notificationsCount || 0}</h3>
                            </div>
                            <div className="bg-danger-subtle text-danger rounded-circle p-3 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                <FaBell className="fs-5" />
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
                            <FaUserCheck className="me-1" /> Overview
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'orders'}
                            onClick={() => setActiveTab('orders')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaShoppingBag className="me-1" /> My Orders ({orders.length})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'wishlist'}
                            onClick={() => setActiveTab('wishlist')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaHeart className="me-1" /> Wishlist ({wishlist.length})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'recent'}
                            onClick={() => setActiveTab('recent')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaHistory className="me-1" /> Recently Viewed
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link
                            active={activeTab === 'notifications'}
                            onClick={() => setActiveTab('notifications')}
                            className="rounded-3 py-2 cursor-pointer"
                        >
                            <FaBell className="me-1" /> Notifications ({notifications.length})
                        </Nav.Link>
                    </Nav.Item>
                </Nav>
            </Card>

            {/* Tab 1: Overview Tab */}
            {activeTab === 'overview' && (
                <Row className="g-4 mb-4">
                    <Col lg={8}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Quick Actions</h5>
                            <Row className="g-3">
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-success"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => navigate('/products')}
                                    >
                                        <FaShoppingBag className="fs-3" />
                                        <span>Browse Products</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-danger"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => setActiveTab('wishlist')}
                                    >
                                        <FaHeart className="fs-3" />
                                        <span>View Wishlist</span>
                                    </Button>
                                </Col>
                                <Col sm={6} md={4}>
                                    <Button
                                        variant="outline-primary"
                                        className="w-100 p-3 rounded-4 fw-bold text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2"
                                        onClick={() => setActiveTab('orders')}
                                    >
                                        <FaTruck className="fs-3" />
                                        <span>Track Orders</span>
                                    </Button>
                                </Col>
                            </Row>
                        </Card>
                    </Col>

                    <Col lg={4}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 text-dark d-flex align-items-center justify-content-between border-bottom pb-2">
                                <span>Recent Updates</span>
                                <Badge bg="success" className="rounded-pill">Live</Badge>
                            </h5>
                            <ListGroup variant="flush" className="small">
                                {notifications.slice(0, 3).map((n) => (
                                    <ListGroup.Item key={n.id} className="px-0 py-2 border-0">
                                        <div className="fw-bold text-dark">{n.title}</div>
                                        <div className="text-muted">{n.message}</div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Tab 2: My Orders Table */}
            {activeTab === 'orders' && (
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                    <Card.Header className="bg-white p-3 p-md-4 border-bottom">
                        <Row className="g-3 align-items-center">
                            <Col md={6}>
                                <InputGroup>
                                    <InputGroup.Text className="bg-light border-end-0">
                                        <FaSearch className="text-muted" />
                                    </InputGroup.Text>
                                    <Form.Control
                                        type="text"
                                        placeholder="Search order by product or seller name..."
                                        value={orderSearch}
                                        onChange={(e) => setOrderSearch(e.target.value)}
                                        className="border-start-0 shadow-none py-2"
                                    />
                                </InputGroup>
                            </Col>
                            <Col md={6}>
                                <Form.Select
                                    value={orderStatusFilter}
                                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                                    className="shadow-none py-2"
                                >
                                    <option value="all">All Delivery Statuses</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                </Form.Select>
                            </Col>
                        </Row>
                    </Card.Header>
                    <Card.Body className="p-0">
                        {loading ? (
                            <div className="text-center py-5">
                                <Spinner animation="border" variant="success" />
                                <p className="mt-2 text-muted fw-semibold">Loading orders history...</p>
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="text-center py-5">
                                <FaShoppingBag className="display-4 text-muted opacity-50 mb-3" />
                                <h5 className="fw-bold">No Orders Found</h5>
                                <p className="text-muted">You have not placed any orders matching this criteria yet.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <Table hover align="middle" className="mb-0">
                                    <thead className="table-light small text-secondary fw-semibold">
                                        <tr>
                                            <th className="ps-4">Product</th>
                                            <th>Seller Name</th>
                                            <th>Order Date</th>
                                            <th>Total Price (₹)</th>
                                            <th>Payment</th>
                                            <th>Delivery Status</th>
                                            <th>Estimated Delivery</th>
                                            <th className="text-end pe-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredOrders.map((ord) => {
                                            let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&auto=format&fit=crop&q=80';
                                            try {
                                                const parsed = typeof ord.product?.productImages === 'string' ? JSON.parse(ord.product.productImages) : ord.product?.productImages;
                                                if (parsed && parsed.length > 0) mainImg = parsed[0];
                                            } catch (e) {}

                                            return (
                                                <tr key={ord.id}>
                                                    <td className="ps-4 py-3">
                                                        <div className="d-flex align-items-center gap-3">
                                                            <img
                                                                src={mainImg}
                                                                alt={ord.product?.productName}
                                                                className="rounded-3 object-fit-cover border"
                                                                style={{ width: '55px', height: '55px' }}
                                                            />
                                                            <div>
                                                                <div className="fw-bold text-dark text-truncate" style={{ maxWidth: '220px' }}>
                                                                    {ord.product?.productName || 'ShopVerse Product'}
                                                                </div>
                                                                <small className="text-muted">Order #{ord.id + 1000}</small>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="fw-semibold text-secondary">
                                                        {ord.seller?.fullName || 'Verified Seller'}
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
                                                        <Badge bg={ord.deliveryStatus === 'Delivered' ? 'success' : ord.deliveryStatus === 'Shipped' ? 'info' : 'warning'}>
                                                            {ord.deliveryStatus}
                                                        </Badge>
                                                    </td>
                                                    <td className="text-muted small">
                                                        {new Date(new Date(ord.createdAt).getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN')}
                                                    </td>
                                                    <td className="text-end pe-4">
                                                        <div className="d-flex justify-content-end gap-1">
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedOrder(ord);
                                                                    setShowOrderModal(true);
                                                                }}
                                                                title="View Receipt"
                                                            >
                                                                <FaEye />
                                                            </Button>
                                                            <Button
                                                                variant="outline-success"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedOrder(ord);
                                                                    setShowTrackModal(true);
                                                                }}
                                                                title="Track Package"
                                                            >
                                                                <FaTruck />
                                                            </Button>
                                                            <Button
                                                                variant="outline-secondary"
                                                                size="sm"
                                                                onClick={() => showToast(`Invoice #${ord.id + 1000} downloaded.`)}
                                                                title="Download Invoice"
                                                            >
                                                                <FaDownload />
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

            {/* Tab 3: Wishlist Cards Section */}
            {activeTab === 'wishlist' && (
                <div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">My Saved Wishlist Items ({wishlist.length})</h5>
                    </div>
                    {wishlist.length === 0 ? (
                        <Card className="border-0 shadow-sm rounded-4 p-5 text-center">
                            <FaHeart className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">Your Wishlist is Empty</h5>
                            <p className="text-muted">Explore items and click the heart icon to save them for later!</p>
                            <div>
                                <Button variant="success" onClick={() => navigate('/products')}>
                                    Explore Products
                                </Button>
                            </div>
                        </Card>
                    ) : (
                        <Row className="g-4 mb-4">
                            {wishlist.map((item) => {
                                let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                                try {
                                    const parsed = typeof item.productImages === 'string' ? JSON.parse(item.productImages) : item.productImages;
                                    if (parsed && parsed.length > 0) mainImg = parsed[0];
                                } catch (e) {}

                                return (
                                    <Col key={item.id} xs={12} sm={6} lg={4} xl={3}>
                                        <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                                            <div className="position-relative" style={{ height: '180px', overflow: 'hidden' }}>
                                                <Card.Img
                                                    src={mainImg}
                                                    className="w-100 h-100 object-fit-cover"
                                                />
                                                <Button
                                                    variant="light"
                                                    className="position-absolute top-0 end-0 m-2 rounded-circle p-2 shadow-sm"
                                                    onClick={() => handleRemoveWishlist(item.id, item.productName)}
                                                    title="Remove from Wishlist"
                                                >
                                                    <FaTrashAlt className="text-danger" />
                                                </Button>
                                                <Badge bg="success" className="position-absolute top-0 start-0 m-2 px-2 py-1">
                                                    {item.productCondition || 'New'}
                                                </Badge>
                                            </div>
                                            <Card.Body className="d-flex flex-column justify-content-between p-3">
                                                <div>
                                                    <small className="text-muted d-block mb-1">{item.category?.categoryName || 'General'}</small>
                                                    <Card.Title className="fw-bold fs-6 text-truncate mb-2">{item.productName}</Card.Title>
                                                    <div className="fs-5 fw-bold text-success mb-2">{formatINR(item.price)}</div>
                                                    <small className="text-muted d-flex align-items-center gap-1 mb-3">
                                                        <FaMapMarkerAlt className="text-danger" /> {item.location}
                                                    </small>
                                                </div>
                                                <div className="d-flex gap-2">
                                                    <Button
                                                        variant="success"
                                                        size="sm"
                                                        className="w-100 fw-bold"
                                                        onClick={() => navigate(`/products/${item.id}`)}
                                                    >
                                                        Buy Now
                                                    </Button>
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedSeller(item.seller?.fullName || 'Seller');
                                                            setShowChatModal(true);
                                                        }}
                                                        title="Chat Seller"
                                                    >
                                                        <FaComments />
                                                    </Button>
                                                </div>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                );
                            })}
                        </Row>
                    )}
                </div>
            )}

            {/* Tab 4: Recently Viewed Products */}
            {activeTab === 'recent' && (
                <div>
                    <h5 className="fw-bold mb-3">Recently Viewed Products</h5>
                    <Row className="g-4 mb-4">
                        {recentProducts.map((p) => {
                            let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                            try {
                                const parsed = typeof p.productImages === 'string' ? JSON.parse(p.productImages) : p.productImages;
                                if (parsed && parsed.length > 0) mainImg = parsed[0];
                            } catch (e) {}

                            return (
                                <Col key={p.id} xs={12} sm={6} lg={3}>
                                    <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                                        <img src={mainImg} alt={p.productName} className="w-100 object-fit-cover" style={{ height: '160px' }} />
                                        <Card.Body className="p-3 d-flex flex-column justify-content-between">
                                            <div>
                                                <Card.Title className="fw-bold fs-6 text-truncate mb-1">{p.productName}</Card.Title>
                                                <div className="fw-bold text-success mb-2">{formatINR(p.price)}</div>
                                            </div>
                                            <Button variant="outline-success" size="sm" onClick={() => navigate(`/products/${p.id}`)}>
                                                View Product
                                            </Button>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </div>
            )}

            {/* Tab 5: Notifications Feed Tab */}
            {activeTab === 'notifications' && (
                <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                    <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Notifications Feed</h5>
                    <ListGroup variant="flush">
                        {notifications.map((n) => (
                            <ListGroup.Item key={n.id} className="py-3">
                                <div className="d-flex align-items-center gap-3">
                                    <FaBell className="text-warning fs-4" />
                                    <div>
                                        <h6 className="fw-bold mb-0">{n.title}</h6>
                                        <small className="text-muted">{n.message}</small>
                                    </div>
                                    <small className="text-muted ms-auto">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                </div>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                </Card>
            )}

            {/* Track Order Timeline Modal */}
            <Modal show={showTrackModal} onHide={() => setShowTrackModal(false)} centered size="lg">
                <Modal.Header closeButton className="bg-success text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaTruck className="me-2" /> Track Package #{selectedOrder?.id + 1000}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <h6 className="fw-bold mb-3">Item: {selectedOrder?.product?.productName}</h6>
                    <div className="py-3">
                        <div className="d-flex justify-content-between mb-2 small fw-bold">
                            <span className="text-success"><FaCheckCircle /> Order Placed</span>
                            <span className="text-success"><FaCheckCircle /> Processing</span>
                            <span className="text-primary"><FaTruck /> Shipped</span>
                            <span className="text-muted"><FaBoxOpen /> Out for Delivery</span>
                        </div>
                        <ProgressBar now={75} variant="success" style={{ height: '10px' }} className="rounded-pill" />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowTrackModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>

            {/* Order Details Invoice Modal */}
            <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)} centered>
                <Modal.Header closeButton className="bg-dark text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaShoppingBag className="me-2" /> Order Invoice #{selectedOrder?.id + 1000}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <p className="mb-1"><strong>Item:</strong> {selectedOrder?.product?.productName}</p>
                    <p className="mb-1"><strong>Seller:</strong> {selectedOrder?.seller?.fullName}</p>
                    <p className="mb-1"><strong>Total Amount:</strong> {formatINR(selectedOrder?.amount)}</p>
                    <p className="mb-1"><strong>Payment Status:</strong> <Badge bg="success">{selectedOrder?.paymentStatus}</Badge></p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowOrderModal(false)}>Close</Button>
                    <Button variant="success" onClick={() => showToast('Invoice PDF downloaded.')}>Download PDF</Button>
                </Modal.Footer>
            </Modal>

            {/* Chat Seller Modal */}
            <Modal show={showChatModal} onHide={() => setShowChatModal(false)} centered>
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title className="fs-5 fw-bold"><FaComments className="me-2" /> Chat with {selectedSeller}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <Form.Control as="textarea" rows={3} placeholder="Write message to seller..." />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowChatModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={() => { setShowChatModal(false); showToast('Message sent to seller.'); }}>
                        Send Message
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default BuyerDashboard;
