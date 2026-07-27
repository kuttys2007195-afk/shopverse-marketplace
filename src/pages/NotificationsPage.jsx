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
    Pagination,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaBell,
    FaSearch,
    FaFilter,
    FaCheckDouble,
    FaTrash,
    FaEye,
    FaHandHoldingUsd,
    FaShoppingBag,
    FaComments,
    FaStar,
    FaTag,
    FaCheckCircle,
    FaExclamationCircle,
    FaBoxOpen,
    FaBullhorn,
    FaBan,
    FaRupeeSign
} from 'react-icons/fa';
import {
    fetchNotificationsApi,
    markReadApi,
    markAllReadApi,
    deleteNotificationApi
} from '../api/notificationApi';

const NotificationsPage = () => {
    const navigate = useNavigate();

    // Data States
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search & Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [readFilter, setReadFilter] = useState('all');

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Load Notifications
    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError('');
            const params = {};
            if (typeFilter !== 'all') params.type = typeFilter;
            if (readFilter === 'unread') params.isRead = 'false';
            if (readFilter === 'read') params.isRead = 'true';
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const res = await fetchNotificationsApi(params);
            if (res.success) {
                setNotifications(res.data || []);
                setUnreadCount(res.unreadCount || 0);
            } else {
                setError(res.message || 'Failed to load notifications.');
            }
        } catch (err) {
            console.error('Error fetching notifications:', err);
            setError('Error loading notifications list.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, [typeFilter, readFilter]);

    // Handle Search Submit
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadNotifications();
    };

    // Mark Single Notification as Read
    const handleMarkRead = async (id) => {
        try {
            const res = await markReadApi(id);
            if (res.success) {
                setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
                );
                setUnreadCount(res.unreadCount || 0);
                triggerToast('Marked as read.');
            }
        } catch (err) {
            console.error('Mark read error:', err);
        }
    };

    // Mark ALL as Read
    const handleMarkAllRead = async () => {
        try {
            const res = await markAllReadApi();
            if (res.success) {
                setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                setUnreadCount(0);
                triggerToast('All notifications marked as read.');
            }
        } catch (err) {
            console.error('Mark all read error:', err);
        }
    };

    // Delete Single Notification
    const handleDelete = async (id) => {
        try {
            const res = await deleteNotificationApi(id);
            if (res.success) {
                setNotifications((prev) => prev.filter((n) => n.id !== id));
                setUnreadCount(res.unreadCount || 0);
                triggerToast('Notification deleted.');
            }
        } catch (err) {
            console.error('Delete notification error:', err);
        }
    };

    // Action Details Navigator
    const handleViewDetails = (notif) => {
        if (!notif.isRead) {
            handleMarkRead(notif.id);
        }

        if (notif.productId) {
            navigate(`/products/${notif.productId}`);
            return;
        }

        if (notif.type.includes('Offer')) {
            navigate('/offers');
            return;
        }

        if (notif.type.includes('Message')) {
            navigate('/messages');
            return;
        }

        if (notif.type.includes('Order')) {
            navigate('/dashboard/buyer');
            return;
        }

        navigate('/dashboard');
    };

    // Helper for Type Icon
    const getTypeIcon = (type) => {
        switch (type) {
            case 'NewOfferReceived':
            case 'CounterOfferReceived':
            case 'OfferAccepted':
            case 'OfferRejected':
                return <FaHandHoldingUsd className="text-warning fs-4" />;
            case 'OrderConfirmed':
            case 'OrderCancelled':
            case 'ProductSold':
            case 'ProductReserved':
                return <FaShoppingBag className="text-success fs-4" />;
            case 'NewMessage':
                return <FaComments className="text-info fs-4" />;
            case 'ReviewReceived':
                return <FaStar className="text-warning fs-4" />;
            case 'WishlistPriceDrop':
                return <FaTag className="text-danger fs-4" />;
            case 'SellerVerified':
                return <FaCheckCircle className="text-primary fs-4" />;
            case 'AdminAnnouncement':
                return <FaBullhorn className="text-primary fs-4" />;
            default:
                return <FaBell className="text-secondary fs-4" />;
        }
    };

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaBell className="text-primary" /> System Notifications
                        {unreadCount > 0 && <Badge bg="danger" className="rounded-pill fs-6">{unreadCount} Unread</Badge>}
                    </h1>
                    <p className="text-muted mb-0">Real-time alerts on your orders, offers, inquiries, and platform updates</p>
                </div>
                <Button
                    variant="outline-primary"
                    onClick={handleMarkAllRead}
                    disabled={unreadCount === 0}
                    className="fw-bold px-3 py-2 rounded-3 align-self-start align-self-md-center"
                >
                    <FaCheckDouble className="me-1" /> Mark All as Read
                </Button>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationCircle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* Search & Filter Control Bar */}
            <Card className="border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
                <Form onSubmit={handleSearchSubmit}>
                    <Row className="g-3 align-items-center">
                        <Col md={5}>
                            <InputGroup>
                                <InputGroup.Text className="bg-light border-end-0">
                                    <FaSearch className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by title or notification text..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="border-start-0 shadow-none py-2"
                                />
                            </InputGroup>
                        </Col>
                        <Col md={4}>
                            <InputGroup>
                                <InputGroup.Text className="bg-light border-end-0">
                                    <FaFilter className="text-muted" />
                                </InputGroup.Text>
                                <Form.Select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="border-start-0 shadow-none py-2"
                                >
                                    <option value="all">All Notification Types</option>
                                    <option value="NewOfferReceived">Offer Received</option>
                                    <option value="OfferAccepted">Offer Accepted</option>
                                    <option value="CounterOfferReceived">Counter Offer</option>
                                    <option value="ProductReserved">Product Reserved</option>
                                    <option value="ProductSold">Product Sold</option>
                                    <option value="NewMessage">New Message</option>
                                    <option value="OrderConfirmed">Order Confirmed</option>
                                    <option value="WishlistPriceDrop">Price Drop</option>
                                    <option value="ReviewReceived">Review Received</option>
                                    <option value="AdminAnnouncement">Admin Alert</option>
                                </Form.Select>
                            </InputGroup>
                        </Col>
                        <Col md={3}>
                            <Form.Select
                                value={readFilter}
                                onChange={(e) => setReadFilter(e.target.value)}
                                className="shadow-none py-2"
                            >
                                <option value="all">All Statuses</option>
                                <option value="unread">Unread Only</option>
                                <option value="read">Read Only</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Form>
            </Card>

            {/* Notifications Feed */}
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <Card.Header className="bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">Notifications Feed ({notifications.length})</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted fw-semibold">Loading notifications stream...</p>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-5">
                            <FaBell className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">No Notifications Found</h5>
                            <p className="text-muted">You are all caught up! There are no new alerts matching your search.</p>
                        </div>
                    ) : (
                        <div className="list-group list-group-flush">
                            {notifications.map((notif) => {
                                let prodImg = null;
                                try {
                                    if (notif.product?.productImages) {
                                        const parsed = typeof notif.product.productImages === 'string'
                                            ? JSON.parse(notif.product.productImages)
                                            : notif.product.productImages;
                                        if (parsed && parsed.length > 0) prodImg = parsed[0];
                                    }
                                } catch (e) {}

                                return (
                                    <div
                                        key={notif.id}
                                        className={`list-group-item p-4 border-bottom transition-all ${
                                            !notif.isRead ? 'bg-light-subtle border-start border-primary border-4' : 'bg-white'
                                        }`}
                                    >
                                        <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3">
                                            {/* Left Section: Icon & Text */}
                                            <div className="d-flex align-items-start gap-3">
                                                <div className="p-3 bg-light rounded-circle shadow-xs">
                                                    {getTypeIcon(notif.type)}
                                                </div>

                                                <div>
                                                    <div className="d-flex align-items-center gap-2 mb-1">
                                                        <h6 className="fw-bold text-dark mb-0">{notif.title}</h6>
                                                        {!notif.isRead ? (
                                                            <Badge bg="danger" className="rounded-pill" style={{ fontSize: '10px' }}>
                                                                New
                                                            </Badge>
                                                        ) : (
                                                            <Badge bg="light" className="text-muted border" style={{ fontSize: '10px' }}>
                                                                Read
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-secondary mb-2 lh-base">{notif.message}</p>
                                                    <small className="text-muted d-block">
                                                        {new Date(notif.createdAt).toLocaleDateString('en-IN', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </small>
                                                </div>
                                            </div>

                                            {/* Right Section: Thumbnail & Quick Actions */}
                                            <div className="d-flex align-items-center gap-3 ms-auto ms-md-0">
                                                {prodImg && (
                                                    <img
                                                        src={prodImg}
                                                        alt="Product Thumbnail"
                                                        className="rounded-3 object-fit-cover border cursor-pointer"
                                                        style={{ width: '55px', height: '55px' }}
                                                        onClick={() => handleViewDetails(notif)}
                                                    />
                                                )}

                                                <div className="d-flex gap-1">
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="fw-semibold"
                                                        onClick={() => handleViewDetails(notif)}
                                                    >
                                                        <FaEye className="me-1" /> View
                                                    </Button>

                                                    {!notif.isRead && (
                                                        <Button
                                                            variant="outline-success"
                                                            size="sm"
                                                            onClick={() => handleMarkRead(notif.id)}
                                                            title="Mark as Read"
                                                        >
                                                            <FaCheckCircle />
                                                        </Button>
                                                    )}

                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => handleDelete(notif.id)}
                                                        title="Delete Notification"
                                                    >
                                                        <FaTrash />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </Card.Body>
            </Card>

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={3500} autohide bg="primary" className="text-white">
                    <Toast.Header closeButton={false} className="bg-primary text-white fw-bold">
                        <FaBell className="me-2" /> ShopVerse Notification
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default NotificationsPage;
