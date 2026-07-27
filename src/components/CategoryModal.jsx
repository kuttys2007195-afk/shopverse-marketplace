import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { FaImage, FaTag, FaBoxOpen } from 'react-icons/fa';

const CategoryModal = ({ show, handleClose, handleSubmit, initialData = null, isSubmitting = false, apiError = '' }) => {
    const isEdit = Boolean(initialData);

    const [categoryName, setCategoryName] = useState('');
    const [categoryImage, setCategoryImage] = useState('');
    const [productCount, setProductCount] = useState(0);
    const [validated, setValidated] = useState(false);
    const [validationError, setValidationError] = useState('');

    useEffect(() => {
        if (initialData) {
            setCategoryName(initialData.categoryName || '');
            setCategoryImage(initialData.categoryImage || '');
            setProductCount(initialData.productCount || 0);
        } else {
            setCategoryName('');
            setCategoryImage('');
            setProductCount(0);
        }
        setValidated(false);
        setValidationError('');
    }, [initialData, show]);

    const onSubmit = (e) => {
        e.preventDefault();
        setValidationError('');

        if (!categoryName.trim()) {
            setValidationError('Category Name is required.');
            setValidated(true);
            return;
        }

        handleSubmit({
            categoryName: categoryName.trim(),
            categoryImage: categoryImage.trim() || undefined,
            productCount: Number(productCount) || 0
        });
    };

    return (
        <Modal show={show} onHide={handleClose} centered backdrop="static">
            <Modal.Header closeButton className="bg-light">
                <Modal.Title className="fw-bold fs-5 text-primary">
                    <FaTag className="me-2" />
                    {isEdit ? 'Edit Category' : 'Add New Category'}
                </Modal.Title>
            </Modal.Header>
            <Form noValidate validated={validated} onSubmit={onSubmit}>
                <Modal.Body className="p-4">
                    {(apiError || validationError) && (
                        <Alert variant="danger" className="py-2">
                            {apiError || validationError}
                        </Alert>
                    )}

                    <Form.Group className="mb-3" controlId="categoryNameInput">
                        <Form.Label className="fw-semibold">Category Name <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="e.g. Mobiles, Electronics, Fashion"
                            value={categoryName}
                            onChange={(e) => setCategoryName(e.target.value)}
                            required
                        />
                        <Form.Control.Feedback type="invalid">
                            Please provide a valid category name.
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="categoryImageInput">
                        <Form.Label className="fw-semibold">
                            <FaImage className="me-1" /> Image URL (Optional)
                        </Form.Label>
                        <Form.Control
                            type="url"
                            placeholder="https://example.com/category-image.jpg"
                            value={categoryImage}
                            onChange={(e) => setCategoryImage(e.target.value)}
                        />
                        <Form.Text className="text-muted">
                            Leave blank to use default high-quality placeholder.
                        </Form.Text>
                    </Form.Group>

                    {categoryImage && (
                        <div className="mb-3 text-center">
                            <small className="text-muted d-block mb-1">Image Preview</small>
                            <img
                                src={categoryImage}
                                alt="Preview"
                                className="img-thumbnail rounded"
                                style={{ maxHeight: '120px', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80';
                                }}
                            />
                        </div>
                    )}

                    <Form.Group className="mb-3" controlId="productCountInput">
                        <Form.Label className="fw-semibold">
                            <FaBoxOpen className="me-1" /> Products Count
                        </Form.Label>
                        <Form.Control
                            type="number"
                            min="0"
                            placeholder="0"
                            value={productCount}
                            onChange={(e) => setProductCount(e.target.value)}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer className="bg-light">
                    <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" disabled={isSubmitting} className="px-4">
                        {isSubmitting ? (
                            <>
                                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                                Saving...
                            </>
                        ) : isEdit ? (
                            'Update Category'
                        ) : (
                            'Add Category'
                        )}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default CategoryModal;
