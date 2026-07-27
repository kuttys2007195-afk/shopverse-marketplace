import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Table,
    Modal,
    Form,
    Spinner,
    Alert,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import {
    FaUserCheck,
    FaShieldAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaEye,
    FaFileAlt,
    FaBuilding,
    FaUniversity,
    FaSearch,
    FaExclamationTriangle
} from 'react-icons/fa';
import { fetchVerificationApi, approveVerificationApi, rejectVerificationApi } from '../api/verificationApi';

const AdminVerification = () => {
    const [verifications, setVerifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal States
    const [showDocModal, setShowDocModal] = useState(false);
    const [selectedVerif, setSelectedVerif] = useState(null);

    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectTargetId, setRejectTargetId] = useState(null);
    const [adminRemarks, setAdminRemarks] = useState('');

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Load Admin Verification List
    const loadVerifications = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await fetchVerificationApi({ admin: 'true' });
            if (res.success) {
                setVerifications(res.data || []);
            } else {
                setError(res.message || 'Failed to load verification applications.');
            }
        } catch (err) {
            console.error('Fetch admin verifications error:', err);
            setError('Error loading verification requests.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVerifications();
    }, []);

    // Approve Handler
    const handleApprove = async (id, sellerName) => {
        try {
            const res = await approveVerificationApi(id, { adminRemarks: 'Approved by Admin' });
            if (res.success) {
                triggerToast(`Seller "${sellerName}" verification approved! Green badge unlocked.`);
                loadVerifications();
            }
        } catch (err) {
            console.error('Approve error:', err);
            triggerToast('Failed to approve verification.');
        }
    };

    // Reject Handler
    const handleRejectSubmit = async (e) => {
        e.preventDefault();
        if (!rejectTargetId) return;

        try {
            const res = await rejectVerificationApi(rejectTargetId, { adminRemarks });
            if (res.success) {
                triggerToast('Verification request rejected.');
                setShowRejectModal(false);
                setAdminRemarks('');
                setRejectTargetId(null);
                loadVerifications();
            }
        } catch (err) {
            console.error('Reject error:', err);
            triggerToast('Failed to reject verification.');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Verified':
                return <Badge bg="success"><FaCheckCircle className="me-1" /> Verified</Badge>;
            case 'Pending':
                return <Badge bg="warning" className="text-dark">Pending Review</Badge>;
            case 'Rejected':
                return <Badge bg="danger"><FaTimesCircle className="me-1" /> Rejected</Badge>;
            default:
                return <Badge bg="secondary">Not Verified</Badge>;
        }
    };

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaUserCheck className="text-primary" /> Seller Verification Management
                    </h1>
                    <p className="text-muted mb-0">Admin Panel: Inspect documents, approve trust badges, or request revisions.</p>
                </div>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationTriangle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* Verifications Table Card */}
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <Card.Header className="bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">Verification Requests ({verifications.length})</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted fw-semibold">Loading verification applications...</p>
                        </div>
                    ) : verifications.length === 0 ? (
                        <div className="text-center py-5">
                            <FaShieldAlt className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">No Pending Verification Requests</h5>
                            <p className="text-muted">All seller verification applications have been processed.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover align="middle" className="mb-0">
                                <thead className="table-light small text-secondary fw-semibold">
                                    <tr>
                                        <th className="ps-4">Seller</th>
                                        <th>Business Name / GST</th>
                                        <th>Documents Submitted</th>
                                        <th>Submission Date</th>
                                        <th>Status</th>
                                        <th className="text-end pe-4">Admin Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {verifications.map((v) => {
                                        const sellerName = v.user?.fullName || 'ShopVerse Merchant';
                                        const email = v.user?.email || 'N/A';

                                        return (
                                            <tr key={v.id}>
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '45px', height: '45px' }}>
                                                            {sellerName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="fw-bold text-dark">{sellerName}</div>
                                                            <small className="text-muted">{email}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="fw-semibold text-dark">{v.businessName || 'Individual Seller'}</div>
                                                    <small className="text-muted">{v.gstNumber ? `GST: ${v.gstNumber}` : 'No GST provided'}</small>
                                                </td>
                                                <td>
                                                    <div className="d-flex gap-1">
                                                        {v.aadhaarImage && <Badge bg="info" className="text-dark">Aadhaar</Badge>}
                                                        {v.panImage && <Badge bg="primary">PAN</Badge>}
                                                        {v.drivingLicenseImage && <Badge bg="secondary">License</Badge>}
                                                    </div>
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(v.submittedAt || v.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                <td>{getStatusBadge(v.status)}</td>
                                                <td className="text-end pe-4">
                                                    <div className="d-flex justify-content-end gap-1">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => {
                                                                setSelectedVerif(v);
                                                                setShowDocModal(true);
                                                            }}
                                                        >
                                                            <FaEye className="me-1" /> View Docs
                                                        </Button>

                                                        {v.status !== 'Verified' && (
                                                            <Button
                                                                variant="success"
                                                                size="sm"
                                                                className="fw-bold"
                                                                onClick={() => handleApprove(v.id, sellerName)}
                                                            >
                                                                Approve
                                                            </Button>
                                                        )}

                                                        {v.status !== 'Rejected' && (
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setRejectTargetId(v.id);
                                                                    setShowRejectModal(true);
                                                                }}
                                                            >
                                                                Reject
                                                            </Button>
                                                        )}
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

            {/* View Documents Modal */}
            {selectedVerif && (
                <Modal show={showDocModal} onHide={() => setShowDocModal(false)} centered size="lg">
                    <Modal.Header closeButton className="bg-dark text-white">
                        <Modal.Title className="fs-5 fw-bold">
                            <FaShieldAlt className="me-2" /> Document Verification: {selectedVerif.user?.fullName}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        {/* Identity Documents Preview Grid */}
                        <h6 className="fw-bold mb-3 border-bottom pb-2">Uploaded Identity Documents</h6>
                        <Row className="g-3 mb-4">
                            <Col md={6}>
                                <Card className="p-3 bg-light text-center">
                                    <small className="fw-bold d-block mb-2">Aadhaar Card Document</small>
                                    {selectedVerif.aadhaarImage ? (
                                        <img src={selectedVerif.aadhaarImage} alt="Aadhaar Document" className="img-fluid rounded border" style={{ maxHeight: '200px' }} />
                                    ) : (
                                        <span className="text-muted small">Not provided</span>
                                    )}
                                </Card>
                            </Col>
                            <Col md={6}>
                                <Card className="p-3 bg-light text-center">
                                    <small className="fw-bold d-block mb-2">PAN Card Document</small>
                                    {selectedVerif.panImage ? (
                                        <img src={selectedVerif.panImage} alt="PAN Document" className="img-fluid rounded border" style={{ maxHeight: '200px' }} />
                                    ) : (
                                        <span className="text-muted small">Not provided</span>
                                    )}
                                </Card>
                            </Col>
                        </Row>

                        {/* Business & Bank Details Summary */}
                        <Row className="g-3 small">
                            <Col md={6}>
                                <div className="p-3 bg-light rounded-3 border">
                                    <strong className="d-block text-dark mb-1"><FaBuilding className="me-1 text-primary" /> Business Details</strong>
                                    <div>Company: {selectedVerif.businessName || 'N/A'}</div>
                                    <div>GST: {selectedVerif.gstNumber || 'N/A'}</div>
                                    <div>Address: {selectedVerif.businessAddress || 'N/A'}</div>
                                </div>
                            </Col>
                            <Col md={6}>
                                <div className="p-3 bg-light rounded-3 border">
                                    <strong className="d-block text-dark mb-1"><FaUniversity className="me-1 text-primary" /> Bank Payout Details</strong>
                                    <div>Holder: {selectedVerif.accountHolder || 'N/A'}</div>
                                    <div>Bank: {selectedVerif.bankName || 'N/A'}</div>
                                    <div>Account: {selectedVerif.accountNumber || 'N/A'}</div>
                                    <div>IFSC: {selectedVerif.ifscCode || 'N/A'}</div>
                                </div>
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowDocModal(false)}>Close</Button>
                        <Button variant="success" className="fw-bold" onClick={() => {
                            setShowDocModal(false);
                            handleApprove(selectedVerif.id, selectedVerif.user?.fullName);
                        }}>Approve Merchant</Button>
                    </Modal.Footer>
                </Modal>
            )}

            {/* Reject Verification Modal */}
            <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
                <Form onSubmit={handleRejectSubmit}>
                    <Modal.Header closeButton className="bg-danger text-white">
                        <Modal.Title className="fs-5 fw-bold">Reject Verification Request</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Rejection Reason / Admin Remarks <span className="text-danger">*</span></Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Explain why the verification was rejected (e.g. Document image blurry or expired)..."
                                value={adminRemarks}
                                onChange={(e) => setAdminRemarks(e.target.value)}
                                required
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowRejectModal(false)}>Cancel</Button>
                        <Button variant="danger" type="submit" className="fw-bold">Confirm Rejection</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={4000} autohide bg="primary" className="text-white">
                    <Toast.Header closeButton={false} className="bg-primary text-white fw-bold">
                        <FaShieldAlt className="me-2" /> ShopVerse Admin Portal
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default AdminVerification;
