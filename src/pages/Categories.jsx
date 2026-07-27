import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, InputGroup, Form, Modal, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaSearch,
    FaPlus,
    FaEdit,
    FaTrashAlt,
    FaLayerGroup,
    FaBox,
    FaArrowRight,
    FaUserShield,
    FaCheckCircle,
    FaExclamationTriangle
} from 'react-icons/fa';
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from '../api/categoryApi';
import CategoryModal from '../components/CategoryModal';

const Categories = () => {
    const navigate = useNavigate();

    // State management
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isAdmin, setIsAdmin] = useState(true); // Default enabled for demo admin CRUD capabilities

    // Alert Notification State
    const [notification, setNotification] = useState({ show: false, type: 'success', message: '' });

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');

    // Delete Confirmation State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Fetch categories on mount and search change
    const fetchCategoryData = async (query = searchQuery) => {
        try {
            setLoading(true);
            setError('');
            const res = await getCategories(query);
            if (res.success) {
                setCategories(res.data || []);
            } else {
                setError(res.message || 'Failed to load categories');
            }
        } catch (err) {
            console.error('Fetch categories error:', err);
            setError(err.response?.data?.message || 'Error connecting to server. Please check your backend connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategoryData();
    }, []);

    // Handle Search Filter
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        fetchCategoryData(value);
    };

    // Notification Helper
    const triggerNotification = (type, message) => {
        setNotification({ show: true, type, message });
        setTimeout(() => {
            setNotification({ show: false, type: 'success', message: '' });
        }, 4000);
    };

    // Open Add Modal
    const handleOpenAdd = () => {
        setSelectedCategory(null);
        setModalError('');
        setShowModal(true);
    };

    // Open Edit Modal
    const handleOpenEdit = (e, category) => {
        e.stopPropagation(); // Prevent card navigation
        setSelectedCategory(category);
        setModalError('');
        setShowModal(true);
    };

    // Open Delete Modal
    const handleOpenDelete = (e, category) => {
        e.stopPropagation(); // Prevent card navigation
        setCategoryToDelete(category);
        setShowDeleteModal(true);
    };

    // Save Category (Add or Edit)
    const handleSaveCategory = async (formData) => {
        try {
            setIsSubmitting(true);
            setModalError('');

            if (selectedCategory) {
                // Edit mode
                const res = await updateCategory(selectedCategory.id, formData);
                if (res.success) {
                    triggerNotification('success', `Category "${formData.categoryName}" updated successfully!`);
                    setShowModal(false);
                    fetchCategoryData();
                } else {
                    setModalError(res.message || 'Failed to update category');
                }
            } else {
                // Add mode
                const res = await createCategory(formData);
                if (res.success) {
                    triggerNotification('success', `Category "${formData.categoryName}" created successfully!`);
                    setShowModal(false);
                    fetchCategoryData();
                } else {
                    setModalError(res.message || 'Failed to create category');
                }
            }
        } catch (err) {
            console.error('Save category error:', err);
            setModalError(err.response?.data?.message || 'Failed to save category. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Confirm Delete Category
    const handleConfirmDelete = async () => {
        if (!categoryToDelete) return;

        try {
            setIsDeleting(true);
            const res = await deleteCategory(categoryToDelete.id);
            if (res.success) {
                triggerNotification('success', `Category "${categoryToDelete.categoryName}" deleted successfully!`);
                setShowDeleteModal(false);
                setCategoryToDelete(null);
                fetchCategoryData();
            } else {
                triggerNotification('danger', res.message || 'Failed to delete category.');
            }
        } catch (err) {
            console.error('Delete error:', err);
            triggerNotification('danger', err.response?.data?.message || 'Error deleting category.');
        } finally {
            setIsDeleting(false);
        }
    };

    // Category Card Click Handler -> Navigate to Products Page
    const handleCategoryClick = (category) => {
        navigate(`/products?category=${encodeURIComponent(category.categoryName)}`);
    };

    return (
        <Container className="py-5">
            {/* Header Section */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <div className="d-flex align-items-center gap-2">
                        <FaLayerGroup className="text-primary fs-2" />
                        <h1 className="fw-bold fs-2 mb-0">Product Categories</h1>
                    </div>
                    <p className="text-muted mb-0 mt-1">
                        Explore ShopVerse collections and find products by category
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    {/* Admin Mode Toggle */}
                    <Button
                        variant={isAdmin ? 'outline-primary' : 'outline-secondary'}
                        size="sm"
                        className="d-flex align-items-center gap-1 px-3 py-2 fw-semibold"
                        onClick={() => setIsAdmin(!isAdmin)}
                        title="Toggle Admin Controls"
                    >
                        <FaUserShield />
                        {isAdmin ? 'Admin Mode: ON' : 'Buyer View'}
                    </Button>

                    {isAdmin && (
                        <Button
                            variant="primary"
                            className="d-flex align-items-center gap-2 px-4 py-2 shadow-sm rounded-3 fw-bold"
                            onClick={handleOpenAdd}
                        >
                            <FaPlus /> Add Category
                        </Button>
                    )}
                </div>
            </div>

            {/* Notification Toast Alert */}
            {notification.show && (
                <Alert variant={notification.type} dismissible onClose={() => setNotification({ ...notification, show: false })} className="shadow-sm mb-4">
                    <div className="d-flex align-items-center gap-2">
                        <FaCheckCircle className="fs-5" />
                        <span>{notification.message}</span>
                    </div>
                </Alert>
            )}

            {/* Search Bar & Controls */}
            <Row className="mb-4">
                <Col md={6} lg={5}>
                    <InputGroup className="shadow-sm rounded-3 overflow-hidden">
                        <InputGroup.Text className="bg-white border-end-0 ps-3">
                            <FaSearch className="text-muted" />
                        </InputGroup.Text>
                        <Form.Control
                            type="text"
                            placeholder="Search categories..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="border-start-0 py-2 shadow-none"
                        />
                        {searchQuery && (
                            <Button
                                variant="outline-secondary"
                                onClick={() => { setSearchQuery(''); fetchCategoryData(''); }}
                                className="border-start-0"
                            >
                                Clear
                            </Button>
                        )}
                    </InputGroup>
                </Col>
            </Row>

            {/* General Error Alert */}
            {error && (
                <Alert variant="danger" className="shadow-sm mb-4">
                    <FaExclamationTriangle className="me-2" />
                    {error}
                </Alert>
            )}

            {/* Loading State */}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
                    <p className="mt-3 text-muted fw-semibold">Loading categories...</p>
                </div>
            ) : categories.length === 0 ? (
                /* Empty State */
                <Card className="text-center p-5 border-0 shadow-sm rounded-4 my-4">
                    <Card.Body>
                        <FaLayerGroup className="text-muted mb-3 display-4 opacity-50" />
                        <h4 className="fw-bold">No categories found</h4>
                        <p className="text-muted">
                            {searchQuery ? `No category matching "${searchQuery}"` : 'There are currently no categories available.'}
                        </p>
                        {isAdmin && (
                            <Button variant="primary" className="mt-2" onClick={handleOpenAdd}>
                                <FaPlus className="me-2" /> Create First Category
                            </Button>
                        )}
                    </Card.Body>
                </Card>
            ) : (
                /* Category Cards Responsive Grid Layout */
                <Row className="row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
                    {categories.map((category) => (
                        <Col key={category.id}>
                            <Card
                                className="h-100 shadow-sm category-card"
                                onClick={() => handleCategoryClick(category)}
                            >
                                <div className="category-img-wrapper">
                                    <Badge bg="primary" className="category-badge-overlay">
                                        <FaBox className="me-1" /> {category.productCount ?? 0} Products
                                    </Badge>
                                    <img
                                        src={category.categoryImage}
                                        alt={category.categoryName}
                                        className="category-img"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                                        }}
                                    />
                                </div>
                                <Card.Body className="category-card-body d-flex flex-column justify-content-between">
                                    <div>
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <h5 className="category-title mb-0">{category.categoryName}</h5>
                                            <FaArrowRight className="text-primary opacity-50 fs-6 category-arrow" />
                                        </div>
                                        <small className="text-muted">
                                            {category.productCount ?? 0} items available
                                        </small>
                                    </div>

                                    {/* Admin Quick Action Controls */}
                                    {isAdmin && (
                                        <div className="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
                                            <Button
                                                variant="outline-primary"
                                                size="sm"
                                                className="category-action-btn px-2 py-1"
                                                onClick={(e) => handleOpenEdit(e, category)}
                                                title="Edit Category"
                                            >
                                                <FaEdit className="me-1" /> Edit
                                            </Button>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                className="category-action-btn px-2 py-1"
                                                onClick={(e) => handleOpenDelete(e, category)}
                                                title="Delete Category"
                                            >
                                                <FaTrashAlt className="me-1" /> Delete
                                            </Button>
                                        </div>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            {/* Add / Edit Category Modal */}
            <CategoryModal
                show={showModal}
                handleClose={() => setShowModal(false)}
                handleSubmit={handleSaveCategory}
                initialData={selectedCategory}
                isSubmitting={isSubmitting}
                apiError={modalError}
            />

            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
                <Modal.Header closeButton className="bg-danger text-white">
                    <Modal.Title className="fs-5 fw-bold">
                        <FaExclamationTriangle className="me-2" /> Confirm Delete
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-4">
                    <p className="mb-1">
                        Are you sure you want to delete category <strong>"{categoryToDelete?.categoryName}"</strong>?
                    </p>
                    <small className="text-muted">This action cannot be undone.</small>
                </Modal.Body>
                <Modal.Footer className="bg-light">
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleConfirmDelete} disabled={isDeleting} className="px-4">
                        {isDeleting ? (
                            <>
                                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                                Deleting...
                            </>
                        ) : (
                            'Delete Category'
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default Categories;
