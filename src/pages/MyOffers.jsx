import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Table,
    Form,
    InputGroup,
    Spinner,
    Alert,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaHandHoldingUsd,
    FaSearch,
    FaFilter,
    FaRupeeSign,
    FaCheckCircle,
    FaTimesCircle,
    FaExchangeAlt,
    FaEye,
    FaTag,
    FaClock,
    FaUserCheck,
    FaShoppingBag,
    FaExclamationCircle,
    FaBan
} from 'react-icons/fa';
import { getOffersApi, acceptOfferApi, rejectOfferApi, cancelOfferApi } from '../api/offerApi';

const MyOffers = () => {
    const navigate = useNavigate();

    // Data States
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search & Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Toast Notification
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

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

    // Fetch My Sent Offers
    const loadMyOffers = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await getOffersApi({ status: statusFilter });
            if (res.success) {
                setOffers(res.data || []);
            } else {
                setError(res.message || 'Failed to load offers.');
            }
        } catch (err) {
            console.error('Error fetching offers:', err);
            setError('Error loading offers history.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMyOffers();
    }, [statusFilter]);

    // Handle Accept Counter Offer
    const handleAcceptCounter = async (id, productName) => {
        try {
            const res = await acceptOfferApi(id);
            if (res.success) {
                triggerToast(`Counter offer for "${productName}" accepted! Product is now Reserved.`);
                loadMyOffers();
            }
        } catch (err) {
            console.error('Accept counter error:', err);
            triggerToast('Failed to accept counter offer.');
        }
    };

    // Handle Reject Counter Offer
    const handleRejectCounter = async (id, productName) => {
        try {
            const res = await rejectOfferApi(id);
            if (res.success) {
                triggerToast(`Counter offer for "${productName}" rejected.`);
                loadMyOffers();
            }
        } catch (err) {
            console.error('Reject counter error:', err);
        }
    };

    // Handle Cancel Offer
    const handleCancelOffer = async (id, productName) => {
        if (window.confirm(`Cancel your pending offer for "${productName}"?`)) {
            try {
                const res = await cancelOfferApi(id);
                if (res.success) {
                    triggerToast(`Offer for "${productName}" cancelled.`);
                    loadMyOffers();
                }
            } catch (err) {
                console.error('Cancel offer error:', err);
            }
        }
    };

    // Filtered Offers Search
    const filteredOffers = offers.filter((off) => {
        const prodName = off.product?.productName?.toLowerCase() || '';
        const sellerName = off.seller?.fullName?.toLowerCase() || '';
        const query = searchQuery.toLowerCase();
        return prodName.includes(query) || sellerName.includes(query);
    });

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pending':
                return <Badge bg="warning" className="text-dark">Pending</Badge>;
            case 'Accepted':
                return <Badge bg="success">Accepted</Badge>;
            case 'Rejected':
                return <Badge bg="danger">Rejected</Badge>;
            case 'Countered':
                return <Badge bg="primary">Counter Offered</Badge>;
            case 'Reserved':
                return <Badge bg="info" className="text-dark">Reserved</Badge>;
            case 'Sold':
                return <Badge bg="dark">Sold</Badge>;
            case 'Cancelled':
                return <Badge bg="secondary">Cancelled</Badge>;
            default:
                return <Badge bg="light" className="text-dark">{status}</Badge>;
        }
    };

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaHandHoldingUsd className="text-primary" /> Smart Offer Negotiations
                    </h1>
                    <p className="text-muted mb-0">Track price negotiations, counter proposals, and deal reservations</p>
                </div>
                <Button
                    variant="outline-primary"
                    onClick={() => navigate('/products')}
                    className="fw-bold px-3 py-2 rounded-3 align-self-start align-self-md-center"
                >
                    <FaShoppingBag className="me-1" /> Explore Products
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
                <Row className="g-3 align-items-center">
                    <Col md={7}>
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-end-0">
                                <FaSearch className="text-muted" />
                            </InputGroup.Text>
                            <Form.Control
                                type="text"
                                placeholder="Search offer by product or seller name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border-start-0 shadow-none py-2"
                            />
                        </InputGroup>
                    </Col>
                    <Col md={5}>
                        <InputGroup>
                            <InputGroup.Text className="bg-light border-end-0">
                                <FaFilter className="text-muted" />
                            </InputGroup.Text>
                            <Form.Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="border-start-0 shadow-none py-2"
                            >
                                <option value="all">All Offer Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Countered">Counter Offered</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Reserved">Reserved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Cancelled">Cancelled</option>
                            </Form.Select>
                        </InputGroup>
                    </Col>
                </Row>
            </Card>

            {/* Main Offers Table Card */}
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <Card.Header className="bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">My Price Negotiations ({filteredOffers.length})</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted fw-semibold">Loading offer negotiations...</p>
                        </div>
                    ) : filteredOffers.length === 0 ? (
                        <div className="text-center py-5">
                            <FaHandHoldingUsd className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">No Negotiations Found</h5>
                            <p className="text-muted">You haven't submitted any price offers matching this criteria yet.</p>
                            <Button variant="primary" onClick={() => navigate('/products')}>
                                Browse Products & Offer
                            </Button>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover align="middle" className="mb-0">
                                <thead className="table-light small text-secondary fw-semibold">
                                    <tr>
                                        <th className="ps-4">Product</th>
                                        <th>Seller</th>
                                        <th>Original Price (₹)</th>
                                        <th>My Offer (₹)</th>
                                        <th>Counter Price (₹)</th>
                                        <th>Status</th>
                                        <th>Date & Time</th>
                                        <th className="text-end pe-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOffers.map((off) => {
                                        let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&auto=format&fit=crop&q=80';
                                        try {
                                            const parsed = typeof off.product?.productImages === 'string'
                                                ? JSON.parse(off.product.productImages)
                                                : off.product?.productImages;
                                            if (parsed && parsed.length > 0) mainImg = parsed[0];
                                        } catch (e) {}

                                        return (
                                            <tr key={off.id}>
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <img
                                                            src={mainImg}
                                                            alt={off.product?.productName}
                                                            className="rounded-3 object-fit-cover border cursor-pointer"
                                                            style={{ width: '55px', height: '55px' }}
                                                            onClick={() => navigate(`/products/${off.product?.id}`)}
                                                        />
                                                        <div>
                                                            <div
                                                                className="fw-bold text-dark text-truncate cursor-pointer"
                                                                style={{ maxWidth: '200px' }}
                                                                onClick={() => navigate(`/products/${off.product?.id}`)}
                                                            >
                                                                {off.product?.productName || 'ShopVerse Product'}
                                                            </div>
                                                            {off.message && (
                                                                <small className="text-muted d-block text-truncate" style={{ maxWidth: '200px' }}>
                                                                    "{off.message}"
                                                                </small>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="fw-semibold text-secondary">
                                                    {off.seller?.fullName || 'Verified Seller'}
                                                </td>
                                                <td className="text-muted text-decoration-line-through small">
                                                    {formatINR(off.originalPrice || off.product?.price)}
                                                </td>
                                                <td className="fw-bold text-primary fs-6">
                                                    {formatINR(off.offerPrice || off.offeredPrice)}
                                                </td>
                                                <td className="fw-bold text-success fs-6">
                                                    {off.counterOffer || off.counterPrice ? formatINR(off.counterOffer || off.counterPrice) : '—'}
                                                </td>
                                                <td>{getStatusBadge(off.status)}</td>
                                                <td className="text-muted small">
                                                    {new Date(off.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </td>
                                                <td className="text-end pe-4">
                                                    <div className="d-flex justify-content-end gap-1">
                                                        {off.status === 'Countered' && (
                                                            <>
                                                                <Button
                                                                    variant="success"
                                                                    size="sm"
                                                                    className="fw-bold"
                                                                    onClick={() => handleAcceptCounter(off.id, off.product?.productName)}
                                                                >
                                                                    Accept Counter
                                                                </Button>
                                                                <Button
                                                                    variant="outline-danger"
                                                                    size="sm"
                                                                    onClick={() => handleRejectCounter(off.id, off.product?.productName)}
                                                                >
                                                                    Reject
                                                                </Button>
                                                            </>
                                                        )}

                                                        {off.status === 'Pending' && (
                                                            <Button
                                                                variant="outline-secondary"
                                                                size="sm"
                                                                onClick={() => handleCancelOffer(off.id, off.product?.productName)}
                                                            >
                                                                Cancel Offer
                                                            </Button>
                                                        )}

                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => navigate(`/products/${off.product?.id}`)}
                                                            title="View Product"
                                                        >
                                                            <FaEye />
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

            {/* Toast Notification Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={4000} autohide bg="success" className="text-white">
                    <Toast.Header closeButton={false} className="bg-success text-white fw-bold">
                        <FaCheckCircle className="me-2" /> ShopVerse Negotiation
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default MyOffers;
