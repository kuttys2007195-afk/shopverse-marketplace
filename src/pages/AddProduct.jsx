import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Row,
    Col,
    Card,
    Form,
    Button,
    Alert,
    ProgressBar,
    Spinner,
    InputGroup,
    Badge
} from 'react-bootstrap';
import {
    FaCloudUploadAlt,
    FaTrash,
    FaBox,
    FaMapMarkerAlt,
    FaTag,
    FaRupeeSign,
    FaInfoCircle,
    FaCheckCircle,
    FaArrowLeft,
    FaSave,
    FaPaperPlane,
    FaUndo
} from 'react-icons/fa';
import { getCategories } from '../api/categoryApi';
import { createProduct } from '../api/productApi';

const INDIAN_STATES = [
    'Maharashtra',
    'Karnataka',
    'Delhi',
    'Tamil Nadu',
    'Telangana',
    'West Bengal',
    'Gujarat',
    'Haryana',
    'Uttar Pradesh',
    'Punjab',
    'Rajasthan',
    'Kerala'
];

const AddProduct = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    // Form Field States
    const [productName, setProductName] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [brand, setBrand] = useState('');
    const [price, setPrice] = useState('');
    const [productCondition, setProductCondition] = useState('New');
    const [quantity, setQuantity] = useState(1);

    // Location States
    const [state, setState] = useState('Maharashtra');
    const [city, setCity] = useState('Mumbai');
    const [pincode, setPincode] = useState('400001');

    // Categories Data
    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);

    // Image Upload & Drag-and-Drop States
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [dragActive, setDragActive] = useState(false);

    // Submission & UI Progress States
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Fetch Categories for Dropdown
    useEffect(() => {
        const fetchCategoriesData = async () => {
            try {
                const res = await getCategories();
                if (res.success && res.data) {
                    setCategories(res.data);
                    if (res.data.length > 0) {
                        setCategoryId(res.data[0].id);
                    }
                }
            } catch (err) {
                console.error('Error loading categories:', err);
            } finally {
                setLoadingCategories(false);
            }
        };
        fetchCategoriesData();
    }, []);

    // File Validation & Processing
    const handleFiles = (files) => {
        setErrorMsg('');
        const validFiles = [];
        const validPreviews = [...previewUrls];

        if (files.length + selectedFiles.length > 5) {
            setErrorMsg('Maximum 5 images allowed per product!');
            return;
        }

        Array.from(files).forEach((file) => {
            // Validate File Type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                setErrorMsg(`File "${file.name}" is invalid. Only JPG, JPEG, PNG, and WEBP formats are allowed.`);
                return;
            }

            // Validate File Size (5 MB Max)
            if (file.size > 5 * 1024 * 1024) {
                setErrorMsg(`File "${file.name}" exceeds the 5 MB size limit.`);
                return;
            }

            validFiles.push(file);

            // Generate Data URL for Preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrls((prev) => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });

        setSelectedFiles((prev) => [...prev, ...validFiles]);
    };

    // File Drop Handlers
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFileInputChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    // Remove Selected Image
    const handleRemoveImage = (index) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
        setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
    };

    // Reset Form
    const handleResetForm = () => {
        setProductName('');
        setDescription('');
        setBrand('');
        setPrice('');
        setProductCondition('New');
        setQuantity(1);
        setState('Maharashtra');
        setCity('Mumbai');
        setPincode('400001');
        setSelectedFiles([]);
        setPreviewUrls([]);
        setErrorMsg('');
        setSuccessMsg('');
        setUploadProgress(0);
    };

    // Form Submission (Publish or Save as Draft)
    const handleSubmit = async (e, statusType = 'Published') => {
        if (e) e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        // Front-end Validations
        if (!productName.trim()) {
            setErrorMsg('Product Name is required.');
            return;
        }

        if (!price || Number(price) <= 0) {
            setErrorMsg('Price must be greater than ₹0.');
            return;
        }

        if (!categoryId) {
            setErrorMsg('Please select a product category.');
            return;
        }

        if (previewUrls.length === 0) {
            setErrorMsg('Please upload at least one product image.');
            return;
        }

        if (pincode && !/^\d{6}$/.test(pincode.trim())) {
            setErrorMsg('Please enter a valid 6-digit Pincode.');
            return;
        }

        try {
            setIsSubmitting(true);
            setUploadProgress(30);

            // Simulate progress animation
            const interval = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(interval);
                        return 90;
                    }
                    return prev + 20;
                });
            }, 200);

            const payload = {
                productName: productName.trim(),
                description: description.trim(),
                categoryId: parseInt(categoryId, 10),
                brand: brand.trim() || 'Generic',
                price: parseFloat(price),
                quantity: parseInt(quantity, 10) || 1,
                productCondition,
                state: state.trim(),
                city: city.trim(),
                pincode: pincode.trim(),
                location: `${city.trim()}, ${state.trim()}`,
                productImages: previewUrls,
                status: statusType
            };

            const res = await createProduct(payload);
            clearInterval(interval);
            setUploadProgress(100);

            if (res.success) {
                setSuccessMsg(
                    statusType === 'Draft'
                        ? 'Product saved as draft successfully!'
                        : 'Product published successfully! Redirecting to My Products...'
                );

                // Redirect to Dashboard after 1.5s
                setTimeout(() => {
                    navigate('/dashboard', {
                        state: {
                            notification: `Product "${productName}" ${statusType === 'Draft' ? 'saved as draft' : 'published'} successfully!`
                        }
                    });
                }, 1500);
            } else {
                setErrorMsg(res.message || 'Failed to list product.');
                setIsSubmitting(false);
            }
        } catch (err) {
            console.error('Submit product error:', err);
            setErrorMsg(err.response?.data?.message || 'Error submitting product. Please try again.');
            setIsSubmitting(false);
        }
    };

    return (
        <Container className="py-5">
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaBox className="text-primary" /> Sell a Product
                    </h1>
                    <p className="text-muted mb-0">Fill out the product information to list your item on ShopVerse</p>
                </div>
                <Button
                    variant="outline-secondary"
                    onClick={() => navigate('/dashboard')}
                    className="d-flex align-items-center gap-2 rounded-3 fw-semibold"
                >
                    <FaArrowLeft /> Back to Dashboard
                </Button>
            </div>

            {/* Notification Alerts */}
            {errorMsg && (
                <Alert variant="danger" dismissible onClose={() => setErrorMsg('')} className="shadow-sm mb-4">
                    <FaInfoCircle className="me-2 fs-5" /> {errorMsg}
                </Alert>
            )}

            {successMsg && (
                <Alert variant="success" className="shadow-sm mb-4">
                    <FaCheckCircle className="me-2 fs-5" /> {successMsg}
                </Alert>
            )}

            {/* Upload Progress Bar */}
            {isSubmitting && (
                <Card className="border-0 shadow-sm rounded-4 p-3 mb-4 bg-light">
                    <div className="d-flex justify-content-between mb-2">
                        <small className="fw-bold text-primary">Uploading & Processing Product...</small>
                        <small className="fw-bold text-primary">{uploadProgress}%</small>
                    </div>
                    <ProgressBar animated now={uploadProgress} variant="primary" style={{ height: '10px' }} className="rounded-pill" />
                </Card>
            )}

            <Form onSubmit={(e) => handleSubmit(e, 'Published')}>
                <Row className="g-4">
                    {/* Left Column: Basic Info & Location */}
                    <Col lg={8}>
                        {/* Basic Information Card */}
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-dark border-bottom pb-2">
                                <FaTag className="text-primary" /> Basic Information
                            </h5>

                            {/* Product Name */}
                            <Form.Group className="mb-3" controlId="productNameInput">
                                <Form.Label className="fw-semibold">
                                    Product Name <span className="text-danger">*</span>
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g. iPhone 15 Pro Max 256GB - Natural Titanium"
                                    value={productName}
                                    onChange={(e) => setProductName(e.target.value)}
                                    required
                                    className="rounded-3 shadow-none py-2"
                                />
                            </Form.Group>

                            {/* Category & Brand Row */}
                            <Row className="g-3 mb-3">
                                <Col md={6}>
                                    <Form.Group controlId="categorySelect">
                                        <Form.Label className="fw-semibold">
                                            Category <span className="text-danger">*</span>
                                        </Form.Label>
                                        <Form.Select
                                            value={categoryId}
                                            onChange={(e) => setCategoryId(e.target.value)}
                                            required
                                            disabled={loadingCategories}
                                            className="rounded-3 shadow-none py-2"
                                        >
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.categoryName}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group controlId="brandInput">
                                        <Form.Label className="fw-semibold">Brand / Manufacturer</Form.Label>
                                        <Form.Control
                                            type="text"
                                            placeholder="e.g. Apple, Samsung, Nike, Sony"
                                            value={brand}
                                            onChange={(e) => setBrand(e.target.value)}
                                            className="rounded-3 shadow-none py-2"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Price, Condition, Quantity Row */}
                            <Row className="g-3 mb-3">
                                <Col md={4}>
                                    <Form.Group controlId="priceInput">
                                        <Form.Label className="fw-semibold">
                                            Price (₹) <span className="text-danger">*</span>
                                        </Form.Label>
                                        <InputGroup>
                                            <InputGroup.Text className="bg-light border-end-0 fw-bold">₹</InputGroup.Text>
                                            <Form.Control
                                                type="number"
                                                placeholder="e.g. 49999"
                                                min="1"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                required
                                                className="border-start-0 rounded-end shadow-none py-2"
                                            />
                                        </InputGroup>
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group controlId="conditionSelect">
                                        <Form.Label className="fw-semibold">Condition</Form.Label>
                                        <Form.Select
                                            value={productCondition}
                                            onChange={(e) => setProductCondition(e.target.value)}
                                            className="rounded-3 shadow-none py-2"
                                        >
                                            <option value="New">Brand New</option>
                                            <option value="Used">Pre-Owned / Used</option>
                                        </Form.Select>
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group controlId="quantityInput">
                                        <Form.Label className="fw-semibold">Quantity Available</Form.Label>
                                        <Form.Control
                                            type="number"
                                            min="1"
                                            value={quantity}
                                            onChange={(e) => setQuantity(e.target.value)}
                                            className="rounded-3 shadow-none py-2"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            {/* Description */}
                            <Form.Group className="mb-2" controlId="descriptionInput">
                                <Form.Label className="fw-semibold">Product Description</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={4}
                                    placeholder="Detailed description of features, condition, warranty, accessories included..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="rounded-3 shadow-none"
                                />
                            </Form.Group>
                        </Card>

                        {/* Location Details Card */}
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-dark border-bottom pb-2">
                                <FaMapMarkerAlt className="text-danger" /> Pickup / Item Location
                            </h5>
                            <Row className="g-3">
                                <Col md={4}>
                                    <Form.Group controlId="stateSelect">
                                        <Form.Label className="fw-semibold">State</Form.Label>
                                        <Form.Select
                                            value={state}
                                            onChange={(e) => setState(e.target.value)}
                                            className="rounded-3 shadow-none py-2"
                                        >
                                            {INDIAN_STATES.map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group controlId="cityInput">
                                        <Form.Label className="fw-semibold">City</Form.Label>
                                        <Form.Control
                                            type="text"
                                            placeholder="e.g. Mumbai, Bengaluru"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            required
                                            className="rounded-3 shadow-none py-2"
                                        />
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group controlId="pincodeInput">
                                        <Form.Label className="fw-semibold">Pincode</Form.Label>
                                        <Form.Control
                                            type="text"
                                            placeholder="e.g. 400001"
                                            maxLength={6}
                                            value={pincode}
                                            onChange={(e) => setPincode(e.target.value)}
                                            className="rounded-3 shadow-none py-2"
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>
                        </Card>
                    </Col>

                    {/* Right Column: Image Upload Drag & Drop & Action Bar */}
                    <Col lg={4}>
                        {/* Product Images Card */}
                        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
                            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-dark border-bottom pb-2">
                                <FaCloudUploadAlt className="text-primary" /> Product Images <span className="text-danger">*</span>
                            </h5>

                            {/* Drag and Drop Zone */}
                            <div
                                className={`drag-drop-zone p-4 text-center border-2 border-dashed rounded-4 transition-all mb-3 ${
                                    dragActive ? 'border-primary bg-primary-subtle' : 'border-secondary-subtle bg-light'
                                }`}
                                onDragEnter={handleDrag}
                                onDragOver={handleDrag}
                                onDragLeave={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current.click()}
                                style={{ cursor: 'pointer', borderStyle: 'dashed' }}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={handleFileInputChange}
                                    style={{ display: 'none' }}
                                />
                                <FaCloudUploadAlt className="display-4 text-primary mb-2 opacity-75" />
                                <h6 className="fw-bold mb-1">Drag & Drop Images Here</h6>
                                <p className="text-muted small mb-1">or click to browse from device</p>
                                <Badge bg="secondary" className="px-2 py-1 small">
                                    Up to 5 images • Max 5 MB each (JPG, PNG, WEBP)
                                </Badge>
                            </div>

                            {/* Preview Grid */}
                            {previewUrls.length > 0 && (
                                <div>
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <small className="fw-bold text-secondary">
                                            Uploaded ({previewUrls.length}/5)
                                        </small>
                                        <small className="text-muted">First image is cover</small>
                                    </div>
                                    <Row className="g-2">
                                        {previewUrls.map((url, idx) => (
                                            <Col key={idx} xs={4} className="position-relative">
                                                <div className="preview-thumb-wrapper rounded-3 overflow-hidden border shadow-sm" style={{ height: '80px' }}>
                                                    <img
                                                        src={url}
                                                        alt={`Preview ${idx + 1}`}
                                                        className="w-100 h-100 object-fit-cover"
                                                    />
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        className="position-absolute top-0 end-0 m-1 rounded-circle p-1 d-flex align-items-center justify-content-center"
                                                        style={{ width: '22px', height: '22px', fontSize: '10px' }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRemoveImage(idx);
                                                        }}
                                                        title="Remove Image"
                                                    >
                                                        <FaTrash />
                                                    </Button>
                                                    {idx === 0 && (
                                                        <Badge bg="primary" className="position-absolute bottom-0 start-0 m-1 px-1 py-0 fs-8">
                                                            Cover
                                                        </Badge>
                                                    )}
                                                </div>
                                            </Col>
                                        ))}
                                    </Row>
                                </div>
                            )}
                        </Card>

                        {/* Action Buttons Box */}
                        <Card className="border-0 shadow-sm rounded-4 p-4 sticky-lg-top" style={{ top: '90px' }}>
                            <h6 className="fw-bold mb-3 text-secondary">Actions</h6>

                            <Button
                                variant="success"
                                size="lg"
                                type="submit"
                                disabled={isSubmitting}
                                className="w-100 py-3 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2 mb-3 shadow-sm"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Spinner animation="border" size="sm" /> Publishing...
                                    </>
                                ) : (
                                    <>
                                        <FaPaperPlane /> Publish Product
                                    </>
                                )}
                            </Button>

                            <Button
                                variant="outline-primary"
                                type="button"
                                disabled={isSubmitting}
                                onClick={(e) => handleSubmit(e, 'Draft')}
                                className="w-100 py-2 fw-semibold rounded-3 d-flex align-items-center justify-content-center gap-2 mb-2"
                            >
                                <FaSave /> Save as Draft
                            </Button>

                            <Button
                                variant="outline-secondary"
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleResetForm}
                                className="w-100 py-2 fw-semibold rounded-3 d-flex align-items-center justify-content-center gap-2"
                            >
                                <FaUndo /> Reset Form
                            </Button>
                        </Card>
                    </Col>
                </Row>
            </Form>
        </Container>
    );
};

export default AddProduct;
