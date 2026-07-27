import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FaFlag, FaExclamationTriangle, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import { createReportApi } from '../api/reportApi';
import { getProductById } from '../api/productApi';

const ReportProduct = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const productId = id || searchParams.get('productId');
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [reason, setReason] = useState('Fraud / Scam');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        if (productId) {
            setLoading(true);
            getProductById(productId)
                .then(res => {
                    if (res.success) setProduct(res.data);
                })
                .catch(err => console.error('Error fetching product for report:', err))
                .finally(() => setLoading(false));
        }
    }, [productId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!productId) {
            setError('No product selected for reporting.');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setSuccessMsg('');

            const response = await createReportApi({
                productId: parseInt(productId, 10),
                reason,
                description
            });

            if (response.success) {
                setSuccessMsg('Thank you. Your report has been submitted to ShopVerse moderators for investigation.');
                setTimeout(() => {
                    navigate('/products');
                }, 2000);
            } else {
                setError(response.message || 'Failed to submit report.');
            }
        } catch (err) {
            console.error('Report submission error:', err);
            setError(err.response?.data?.message || 'Error submitting report.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Container className="py-5 max-w-600">
            <Button variant="outline-secondary" onClick={() => navigate(-1)} className="mb-4 rounded-3">
                <FaArrowLeft className="me-1" /> Back
            </Button>

            <Card className="border-0 shadow-sm rounded-4 p-4">
                <div className="text-center mb-4">
                    <div className="bg-danger-subtle text-danger rounded-circle p-3 d-inline-flex mb-2">
                        <FaFlag size={28} />
                    </div>
                    <h4 className="fw-bold text-dark mb-1">Report Listing to ShopVerse</h4>
                    <p className="text-muted small">Help us keep ShopVerse safe by reporting illegal, misleading, or counterfeit listings.</p>
                </div>

                {product && (
                    <div className="p-3 bg-light rounded-3 mb-4 d-flex align-items-center gap-3">
                        <img
                            src={typeof product.productImages === 'string' ? JSON.parse(product.productImages)[0] : product.productImages?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&auto=format&fit=crop&q=80'}
                            alt={product.productName}
                            style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            className="rounded-2"
                        />
                        <div>
                            <div className="fw-bold text-dark">{product.productName}</div>
                            <div className="small text-muted">ID: #{product.id} • Seller ID: #{product.sellerId}</div>
                        </div>
                    </div>
                )}

                {error && (
                    <Alert variant="danger" dismissible onClose={() => setError('')} className="shadow-sm">
                        <FaExclamationTriangle className="me-2" /> {error}
                    </Alert>
                )}

                {successMsg && (
                    <Alert variant="success" className="shadow-sm">
                        <FaCheckCircle className="me-2" /> {successMsg}
                    </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3" controlId="reportReason">
                        <Form.Label className="fw-semibold">Reason for Report</Form.Label>
                        <Form.Select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="py-2 rounded-3"
                        >
                            <option value="Fraud / Scam">Fraud / Scam / Fake Seller</option>
                            <option value="Counterfeit Product">Counterfeit or Fake Product</option>
                            <option value="Inappropriate Content">Inappropriate Language / Images</option>
                            <option value="Misleading Description">Misleading Price or Description</option>
                            <option value="Prohibited Item">Prohibited Item</option>
                            <option value="Other">Other Issues</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-4" controlId="reportDetails">
                        <Form.Label className="fw-semibold">Additional Details / Evidence</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            placeholder="Please provide details to help our moderation team investigate..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="py-2 rounded-3"
                        />
                    </Form.Group>

                    <Button
                        type="submit"
                        variant="danger"
                        disabled={submitting || loading}
                        className="w-100 py-3 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                    >
                        {submitting ? <Spinner animation="border" size="sm" /> : <FaFlag />} Submit Moderation Report
                    </Button>
                </Form>
            </Card>
        </Container>
    );
};

export default ReportProduct;
