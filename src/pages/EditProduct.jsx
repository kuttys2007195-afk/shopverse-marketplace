import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Card,
    Form,
    Button,
    Alert,
    Spinner,
    Row,
    Col,
    Badge
} from 'react-bootstrap';
import { FaEdit, FaBox, FaRupeeSign, FaArrowLeft, FaSave, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { getProductById, updateProduct } from '../api/productApi';
import { getCategories } from '../api/categoryApi';
import { formatINR } from '../utils/formatters';

const INDIAN_STATES = [
    'Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Telangana',
    'West Bengal', 'Gujarat', 'Haryana', 'Uttar Pradesh', 'Punjab', 'Rajasthan', 'Kerala'
];

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [formData, setFormData] = useState({
        productName: '',
        categoryId: '',
        price: '',
        condition: 'Used - Like New',
        location: '',
        description: '',
        productImages: '',
        status: 'Published'
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError('');
                const [catRes, prodRes] = await Promise.all([
                    getCategories(),
                    getProductById(id)
                ]);

                if (catRes.success) {
                    setCategories(catRes.data || []);
                }

                if (prodRes.success && prodRes.data) {
                    const prod = prodRes.data;
                    let imgStr = '';
                    if (typeof prod.productImages === 'string') {
                        try {
                            const parsed = JSON.parse(prod.productImages);
                            imgStr = Array.isArray(parsed) ? parsed.join(', ') : prod.productImages;
                        } catch (e) {
                            imgStr = prod.productImages;
                        }
                    } else if (Array.isArray(prod.productImages)) {
                        imgStr = prod.productImages.join(', ');
                    }

                    setFormData({
                        productName: prod.productName || '',
                        categoryId: prod.categoryId || '',
                        price: prod.price || '',
                        condition: prod.condition || 'Used - Like New',
                        location: prod.location || '',
                        description: prod.description || '',
                        productImages: imgStr,
                        status: prod.status || 'Published'
                    });
                } else {
                    setError('Product details could not be retrieved.');
                }
            } catch (err) {
                console.error('Error loading product details:', err);
                setError('Failed to load product details for editing.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.productName || !formData.price || !formData.categoryId) {
            setError('Please fill in all mandatory fields (Name, Category, Price).');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setSuccessMsg('');

            // Format images array
            const imagesArray = formData.productImages
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                categoryId: parseInt(formData.categoryId, 10),
                productImages: imagesArray
            };

            const response = await updateProduct(id, payload);
            if (response.success) {
                setSuccessMsg('Product updated successfully!');
                setTimeout(() => {
                    navigate('/seller/dashboard');
                }, 1500);
            } else {
                setError(response.message || 'Failed to update product');
            }
        } catch (err) {
            console.error('Update product error:', err);
            setError(err.response?.data?.message || 'Error updating product.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2 text-muted fw-semibold">Loading product details...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4 max-w-700">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <Button variant="outline-secondary" onClick={() => navigate(-1)} className="rounded-3">
                    <FaArrowLeft className="me-1" /> Back
                </Button>
                <h3 className="fw-bold mb-0 text-dark">
                    <FaEdit className="me-2 text-primary" /> Edit Product Listing
                </h3>
            </div>

            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')} className="shadow-sm mb-4">
                    <FaExclamationCircle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {successMsg && (
                <Alert variant="success" className="shadow-sm mb-4">
                    <FaCheckCircle className="me-2 fs-5" /> {successMsg}
                </Alert>
            )}

            <Card className="border-0 shadow-sm rounded-4 p-4">
                <Form onSubmit={handleSubmit}>
                    <Row className="g-3">
                        <Col md={12}>
                            <Form.Group controlId="productName">
                                <Form.Label className="fw-semibold">Product Title <span className="text-danger">*</span></Form.Label>
                                <Form.Control
                                    type="text"
                                    name="productName"
                                    value={formData.productName}
                                    onChange={handleChange}
                                    required
                                    className="py-2 rounded-3"
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="categoryId">
                                <Form.Label className="fw-semibold">Category <span className="text-danger">*</span></Form.Label>
                                <Form.Select
                                    name="categoryId"
                                    value={formData.categoryId}
                                    onChange={handleChange}
                                    required
                                    className="py-2 rounded-3"
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.categoryName}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="price">
                                <Form.Label className="fw-semibold">Price in Indian Rupees (₹) <span className="text-danger">*</span></Form.Label>
                                <Form.Control
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                    min="1"
                                    className="py-2 rounded-3"
                                />
                                {formData.price && (
                                    <Form.Text className="text-success fw-bold">
                                        Preview: {formatINR(formData.price)}
                                    </Form.Text>
                                )}
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="condition">
                                <Form.Label className="fw-semibold">Item Condition</Form.Label>
                                <Form.Select
                                    name="condition"
                                    value={formData.condition}
                                    onChange={handleChange}
                                    className="py-2 rounded-3"
                                >
                                    <option value="Brand New">Brand New</option>
                                    <option value="Used - Like New">Used - Like New</option>
                                    <option value="Used - Good">Used - Good</option>
                                    <option value="Used - Fair">Used - Fair</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="location">
                                <Form.Label className="fw-semibold">Location / State</Form.Label>
                                <Form.Select
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="py-2 rounded-3"
                                >
                                    <option value="">Select Location</option>
                                    {INDIAN_STATES.map(st => (
                                        <option key={st} value={st}>{st}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="status">
                                <Form.Label className="fw-semibold">Status</Form.Label>
                                <Form.Select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="py-2 rounded-3"
                                >
                                    <option value="Published">Published</option>
                                    <option value="Draft">Draft</option>
                                    <option value="Sold">Sold</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={12}>
                            <Form.Group controlId="productImages">
                                <Form.Label className="fw-semibold">Image URLs (comma separated)</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="productImages"
                                    value={formData.productImages}
                                    onChange={handleChange}
                                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                                    className="py-2 rounded-3"
                                />
                            </Form.Group>
                        </Col>

                        <Col md={12}>
                            <Form.Group controlId="description">
                                <Form.Label className="fw-semibold">Product Description</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={4}
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="py-2 rounded-3"
                                />
                            </Form.Group>
                        </Col>

                        <Col md={12} className="mt-4">
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={submitting}
                                className="w-100 py-3 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                            >
                                {submitting ? <Spinner animation="border" size="sm" /> : <FaSave />} Save & Update Product Listing
                            </Button>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </Container>
    );
};

export default EditProduct;
