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
import { useNavigate } from 'react-router-dom';
import {
    FaStar,
    FaRegStar,
    FaEdit,
    FaTrash,
    FaEye,
    FaShoppingBag,
    FaCheckCircle,
    FaThumbtack,
    FaArrowLeft
} from 'react-icons/fa';
import { fetchReviewsApi, updateReviewApi, deleteReviewApi } from '../api/reviewApi';

const MyReviews = () => {
    const navigate = useNavigate();

    // Data States
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Edit Modal State
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingReview, setEditingReview] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editTitle, setEditTitle] = useState('');
    const [editDesc, setEditDesc] = useState('');

    // Toast Feedback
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

    // Load My Submitted Reviews
    const loadMyReviews = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await fetchReviewsApi();
            if (res.success) {
                setReviews(res.data || []);
            } else {
                setError(res.message || 'Failed to load reviews.');
            }
        } catch (err) {
            console.error('Error fetching my reviews:', err);
            setError('Error loading your reviews list.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMyReviews();
    }, []);

    // Open Edit Modal
    const handleOpenEdit = (rev) => {
        setEditingReview(rev);
        setEditRating(rev.rating || 5);
        setEditTitle(rev.reviewTitle || '');
        setEditDesc(rev.reviewDescription || rev.comment || '');
        setShowEditModal(true);
    };

    // Submit Edit Review
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!editingReview) return;

        try {
            const res = await updateReviewApi(editingReview.id, {
                rating: editRating,
                reviewTitle: editTitle,
                reviewDescription: editDesc,
                comment: editDesc
            });

            if (res.success) {
                triggerToast('Review updated successfully.');
                setShowEditModal(false);
                loadMyReviews();
            }
        } catch (err) {
            console.error('Edit review error:', err);
            triggerToast('Failed to update review.');
        }
    };

    // Delete Review
    const handleDeleteReview = async (id, prodName) => {
        if (window.confirm(`Delete your review for "${prodName}"?`)) {
            try {
                const res = await deleteReviewApi(id);
                if (res.success) {
                    setReviews((prev) => prev.filter((r) => r.id !== id));
                    triggerToast('Review deleted.');
                }
            } catch (err) {
                console.error('Delete review error:', err);
            }
        }
    };

    return (
        <Container className="py-5">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaStar className="text-warning" /> My Product Reviews
                    </h1>
                    <p className="text-muted mb-0">Manage feedback and ratings you have shared for purchased products</p>
                </div>
                <Button variant="outline-primary" onClick={() => navigate('/products')} className="fw-bold px-3 py-2 rounded-3 align-self-start align-self-md-center">
                    <FaShoppingBag className="me-1" /> Explore More Items
                </Button>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    {error}
                </Alert>
            )}

            {/* Main Reviews List Card */}
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <Card.Header className="bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0 text-dark">Reviewed Products ({reviews.length})</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted fw-semibold">Loading your reviews...</p>
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="text-center py-5">
                            <FaStar className="display-4 text-muted opacity-50 mb-3" />
                            <h5 className="fw-bold">No Reviews Yet</h5>
                            <p className="text-muted">You haven't left any product reviews yet. Share your experience to help other buyers!</p>
                            <Button variant="primary" onClick={() => navigate('/products')}>
                                Browse Products to Review
                            </Button>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover align="middle" className="mb-0">
                                <thead className="table-light small text-secondary fw-semibold">
                                    <tr>
                                        <th className="ps-4">Product</th>
                                        <th>Rating</th>
                                        <th>Review Details</th>
                                        <th>Date Submitted</th>
                                        <th className="text-end pe-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reviews.map((rev) => {
                                        let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=80';
                                        try {
                                            const parsed = typeof rev.product?.productImages === 'string'
                                                ? JSON.parse(rev.product.productImages)
                                                : rev.product?.productImages;
                                            if (parsed && parsed.length > 0) mainImg = parsed[0];
                                        } catch (e) {}

                                        return (
                                            <tr key={rev.id}>
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <img
                                                            src={mainImg}
                                                            alt={rev.product?.productName}
                                                            className="rounded-3 object-fit-cover border cursor-pointer"
                                                            style={{ width: '55px', height: '55px' }}
                                                            onClick={() => navigate(`/products/${rev.product?.id}`)}
                                                        />
                                                        <div>
                                                            <div
                                                                className="fw-bold text-dark text-truncate cursor-pointer"
                                                                style={{ maxWidth: '200px' }}
                                                                onClick={() => navigate(`/products/${rev.product?.id}`)}
                                                            >
                                                                {rev.product?.productName || 'ShopVerse Item'}
                                                            </div>
                                                            <small className="text-primary fw-bold">
                                                                {formatINR(rev.product?.price)}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="text-warning d-flex gap-1 fs-6">
                                                        {[...Array(5)].map((_, i) => (
                                                            i < rev.rating ? <FaStar key={i} /> : <FaRegStar key={i} className="text-muted" />
                                                        ))}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="fw-bold text-dark mb-1">{rev.reviewTitle || `${rev.rating} Star Rating`}</div>
                                                    <p className="text-secondary small mb-0 text-truncate" style={{ maxWidth: '300px' }}>
                                                        {rev.reviewDescription || rev.comment}
                                                    </p>
                                                    <Badge bg="success" className="mt-1" style={{ fontSize: '10px' }}>
                                                        <FaCheckCircle className="me-1" /> Verified Purchase
                                                    </Badge>
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(rev.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                <td className="text-end pe-4">
                                                    <div className="d-flex justify-content-end gap-1">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => navigate(`/products/${rev.product?.id}`)}
                                                            title="View Product"
                                                        >
                                                            <FaEye />
                                                        </Button>

                                                        <Button
                                                            variant="outline-secondary"
                                                            size="sm"
                                                            onClick={() => handleOpenEdit(rev)}
                                                            title="Edit Review"
                                                        >
                                                            <FaEdit />
                                                        </Button>

                                                        <Button
                                                            variant="outline-danger"
                                                            size="sm"
                                                            onClick={() => handleDeleteReview(rev.id, rev.product?.productName)}
                                                            title="Delete Review"
                                                        >
                                                            <FaTrash />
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

            {/* Edit Review Modal */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Form onSubmit={handleEditSubmit}>
                    <Modal.Header closeButton className="bg-primary text-white">
                        <Modal.Title className="fs-5 fw-bold"><FaStar className="me-2" /> Edit Review</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Rating (1 to 5 Stars)</Form.Label>
                            <div className="d-flex gap-2 text-warning fs-3 cursor-pointer py-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span key={star} onClick={() => setEditRating(star)}>
                                        {star <= editRating ? <FaStar /> : <FaRegStar className="text-muted" />}
                                    </span>
                                ))}
                            </div>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Review Title</Form.Label>
                            <Form.Control
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                placeholder="Summarize your review experience..."
                                className="py-2 shadow-none"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Review Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                placeholder="Describe what you liked or disliked about this product..."
                                required
                                className="shadow-none"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" className="fw-bold px-4">Update Review</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={3500} autohide bg="success" className="text-white">
                    <Toast.Header closeButton={false} className="bg-success text-white fw-bold">
                        <FaCheckCircle className="me-2" /> ShopVerse Reviews
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default MyReviews;
