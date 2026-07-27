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
    FaFlag,
    FaSearch,
    FaFilter,
    FaEye,
    FaTrash,
    FaCheckCircle,
    FaBan,
    FaExclamationTriangle,
    FaExclamationCircle,
    FaUserCheck,
    FaBoxOpen
} from 'react-icons/fa';
import { fetchReportsApi, updateReportApi, deleteReportApi } from '../api/reportApi';
import api from '../api/axios';

const AdminReports = () => {
    const navigate = useNavigate();

    // Data States
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search & Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Load Admin Reported Products
    const loadReports = async () => {
        try {
            setLoading(true);
            setError('');
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const res = await fetchReportsApi(params);
            if (res.success) {
                setReports(res.data || []);
            } else {
                setError(res.message || 'Failed to load reports.');
            }
        } catch (err) {
            console.error('Error fetching admin reports:', err);
            setError('Error loading reported products list.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, [statusFilter]);

    // Search submit handler
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadReports();
    };

    // Update Report Status Action (Ignore / Resolve)
    const handleUpdateStatus = async (id, newStatus) => {
        try {
            const res = await updateReportApi(id, { status: newStatus });
            if (res.success) {
                setReports((prev) =>
                    prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
                );
                triggerToast(`Report status updated to ${newStatus}.`);
            }
        } catch (err) {
            console.error('Update report status error:', err);
            triggerToast('Failed to update report status.');
        }
    };

    // Remove Reported Product Listing
    const handleRemoveProduct = async (reportId, productId, productName) => {
        if (window.confirm(`Are you sure you want to remove the reported product listing "${productName}" from ShopVerse?`)) {
            try {
                // Delete product listing
                await api.delete(`/products/${productId}`);
                // Update report status to Resolved
                await updateReportApi(reportId, { status: 'Resolved' });

                triggerToast(`Product listing "${productName}" removed and report resolved.`);
                loadReports();
            } catch (err) {
                console.error('Remove product error:', err);
                triggerToast('Failed to remove product listing.');
            }
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pending':
                return <Badge bg="danger">Pending Review</Badge>;
            case 'Reviewed':
                return <Badge bg="warning" className="text-dark">Reviewed</Badge>;
            case 'Resolved':
                return <Badge bg="success">Resolved</Badge>;
            case 'Ignored':
                return <Badge bg="secondary">Ignored</Badge>;
            default:
                return <Badge bg="light" className="text-dark">{status}</Badge>;
        }
    };

    const pendingCount = reports.filter(r => r.status === 'Pending').length;

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaFlag className="text-danger" /> Reported Product Listings
                        {pendingCount > 0 && <Badge bg="danger" className="rounded-pill fs-6">{pendingCount} Pending</Badge>}
                    </h1>
                    <p className="text-muted mb-0">Admin Moderation Panel: Inspect reported items, resolve scam complaints, or remove fake listings.</p>
                </div>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationTriangle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* Search & Filter Control Bar */}
            <Card className="border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
                <Form onSubmit={handleSearchSubmit}>
                    <Row className="g-3 align-items-center">
                        <Col md={7}>
                            <InputGroup>
                                <InputGroup.Text className="bg-light border-end-0">
                                    <FaSearch className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by product, seller, reporter, or reason..."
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
                                    <option value="all">All Report Statuses</option>
                                    <option value="Pending">Pending Review</option>
                                    <option value="Reviewed">Reviewed</option>
                                    <option value="Resolved">Resolved</option>
                                    <option value="Ignored">Ignored</option>
                                </Form.Select>
                            </InputGroup>
                        </Col>
                    </Row>
                </Form>
            </Card>

            {/* Reported Products Table Card */}
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <Card.Header className="bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">Reported Listings Feed ({reports.length})</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="danger" />
                            <p className="mt-2 text-muted fw-semibold">Loading reported listings...</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="text-center py-5">
                            <FaFlag className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">No Reported Listings Found</h5>
                            <p className="text-muted">There are no flagged product reports matching your search.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover align="middle" className="mb-0">
                                <thead className="table-light small text-secondary fw-semibold">
                                    <tr>
                                        <th className="ps-4">Product</th>
                                        <th>Seller</th>
                                        <th>Reported By</th>
                                        <th>Report Reason</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th className="text-end pe-4">Admin Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.map((rep) => {
                                        let prodImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=80';
                                        try {
                                            const parsed = typeof rep.product?.productImages === 'string'
                                                ? JSON.parse(rep.product.productImages)
                                                : rep.product?.productImages;
                                            if (parsed && parsed.length > 0) prodImg = parsed[0];
                                        } catch (e) {}

                                        return (
                                            <tr key={rep.id}>
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <img
                                                            src={prodImg}
                                                            alt={rep.product?.productName}
                                                            className="rounded-3 object-fit-cover border cursor-pointer"
                                                            style={{ width: '50px', height: '50px' }}
                                                            onClick={() => navigate(`/products/${rep.product?.id}`)}
                                                        />
                                                        <div>
                                                            <div
                                                                className="fw-bold text-dark text-truncate cursor-pointer"
                                                                style={{ maxWidth: '180px' }}
                                                                onClick={() => navigate(`/products/${rep.product?.id}`)}
                                                            >
                                                                {rep.product?.productName || 'ShopVerse Item'}
                                                            </div>
                                                            {rep.description && (
                                                                <small className="text-muted d-block text-truncate" style={{ maxWidth: '180px' }}>
                                                                    "{rep.description}"
                                                                </small>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="fw-semibold text-secondary">
                                                    {rep.product?.seller?.fullName || 'Verified Merchant'}
                                                </td>
                                                <td className="text-dark small fw-semibold">
                                                    {rep.reporter?.fullName || 'ShopVerse Buyer'}
                                                </td>
                                                <td>
                                                    <Badge bg="danger" className="px-2 py-1">
                                                        {rep.reason}
                                                    </Badge>
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(rep.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                <td>{getStatusBadge(rep.status)}</td>
                                                <td className="text-end pe-4">
                                                    <div className="d-flex justify-content-end gap-1">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => navigate(`/products/${rep.product?.id}`)}
                                                            title="View Product"
                                                        >
                                                            <FaEye className="me-1" /> View
                                                        </Button>

                                                        {rep.status !== 'Ignored' && (
                                                            <Button
                                                                variant="outline-secondary"
                                                                size="sm"
                                                                onClick={() => handleUpdateStatus(rep.id, 'Ignored')}
                                                                title="Ignore Report"
                                                            >
                                                                Ignore
                                                            </Button>
                                                        )}

                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleRemoveProduct(rep.id, rep.productId, rep.product?.productName)}
                                                            title="Remove Product Listing"
                                                        >
                                                            <FaTrash className="me-1" /> Remove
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

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={4000} autohide bg="danger" className="text-white">
                    <Toast.Header closeButton={false} className="bg-danger text-white fw-bold">
                        <FaFlag className="me-2" /> ShopVerse Moderation Portal
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default AdminReports;
