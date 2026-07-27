import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Table,
    Nav,
    Tab,
    Form,
    InputGroup,
    Modal,
    Spinner,
    Alert,
    ProgressBar,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaUsers,
    FaUserCheck,
    FaShoppingBag,
    FaBoxes,
    FaFlag,
    FaLayerGroup,
    FaStar,
    FaBell,
    FaCog,
    FaSignOutAlt,
    FaChartLine,
    FaChartPie,
    FaPlus,
    FaTrash,
    FaEye,
    FaShieldAlt,
    FaCheckCircle,
    FaExclamationTriangle
} from 'react-icons/fa';
import {
    fetchAdminDashboardApi,
    fetchAdminUsersApi,
    updateAdminUserApi,
    deleteAdminUserApi,
    fetchAdminProductsApi,
    updateAdminProductApi,
    deleteAdminProductApi,
    fetchAdminCategoriesApi,
    fetchAdminReviewsApi,
    deleteAdminReviewApi
} from '../api/adminApi';
import { fetchReportsApi } from '../api/reportApi';
import { addCategoryApi, deleteCategoryApi } from '../api/categoryApi';

const AdminDashboard = () => {
    const navigate = useNavigate();

    // Active Navigation Tab
    const [activeTab, setActiveTab] = useState('overview');

    // Dashboard Metrics & Charts Data
    const [metrics, setMetrics] = useState({
        totalUsers: 0,
        totalSellers: 0,
        totalBuyers: 0,
        totalProducts: 0,
        activeProducts: 0,
        soldProducts: 0,
        pendingReports: 0,
        totalCategories: 0
    });
    const [categoryDistribution, setCategoryDistribution] = useState([]);
    const [recentNotifications, setRecentNotifications] = useState([]);

    // Tab Specific States
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);

    const [categories, setCategories] = useState([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryDesc, setNewCategoryDesc] = useState('');
    const [showAddCatModal, setShowAddCatModal] = useState(false);

    const [reports, setReports] = useState([]);
    const [reviews, setReviews] = useState([]);

    // Feedback Toast
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    // Load Admin Overview Data
    const loadOverview = async () => {
        try {
            setLoadingOverview(true);
            const res = await fetchAdminDashboardApi();
            if (res.success) {
                setMetrics(res.metrics || {});
                setCategoryDistribution(res.categoryDistribution || []);
                setRecentNotifications(res.recentNotifications || []);
            }
        } catch (err) {
            console.error('Error loading admin overview:', err);
        } finally {
            setLoadingOverview(false);
        }
    };

    // Load Users
    const loadUsers = async () => {
        try {
            const res = await fetchAdminUsersApi({ role: userRoleFilter, search: userSearch });
            if (res.success) setUsers(res.data || []);
        } catch (err) {
            console.error('Error loading users:', err);
        }
    };

    // Load Products
    const loadProducts = async () => {
        try {
            const res = await fetchAdminProductsApi();
            if (res.success) setProducts(res.data || []);
        } catch (err) {
            console.error('Error loading products:', err);
        }
    };

    // Load Categories
    const loadCategories = async () => {
        try {
            const res = await fetchAdminCategoriesApi();
            if (res.success) setCategories(res.data || []);
        } catch (err) {
            console.error('Error loading categories:', err);
        }
    };

    // Load Reports
    const loadReportsData = async () => {
        try {
            const res = await fetchReportsApi();
            if (res.success) setReports(res.data || []);
        } catch (err) {
            console.error('Error loading reports:', err);
        }
    };

    // Load Reviews
    const loadReviewsData = async () => {
        try {
            const res = await fetchAdminReviewsApi();
            if (res.success) setReviews(res.data || []);
        } catch (err) {
            console.error('Error loading reviews:', err);
        }
    };

    useEffect(() => {
        loadOverview();
        loadUsers();
        loadProducts();
        loadCategories();
        loadReportsData();
        loadReviewsData();
    }, []);

    // User Actions
    const handleToggleUserStatus = async (user) => {
        const newStatus = user.accountStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            const res = await updateAdminUserApi(user.id, { accountStatus: newStatus });
            if (res.success) {
                triggerToast(`User "${user.fullName}" account status updated to ${newStatus}.`);
                loadUsers();
            }
        } catch (err) {
            triggerToast('Failed to update user status.');
        }
    };

    const handleDeleteUser = async (user) => {
        if (window.confirm(`Permanently delete user "${user.fullName}"?`)) {
            try {
                const res = await deleteAdminUserApi(user.id);
                if (res.success) {
                    triggerToast(`User "${user.fullName}" deleted.`);
                    loadUsers();
                }
            } catch (err) {
                triggerToast('Failed to delete user.');
            }
        }
    };

    // Product Actions
    const handleToggleFeatured = async (product) => {
        const newFeatured = !product.isFeatured;
        try {
            const res = await updateAdminProductApi(product.id, { isFeatured: newFeatured });
            if (res.success) {
                triggerToast(`Product "${product.productName}" ${newFeatured ? 'marked as Featured' : 'unfeatured'}.`);
                loadProducts();
            }
        } catch (err) {
            triggerToast('Failed to update product featured status.');
        }
    };

    const handleDeleteProduct = async (product) => {
        if (window.confirm(`Delete product listing "${product.productName}"?`)) {
            try {
                const res = await deleteAdminProductApi(product.id);
                if (res.success) {
                    triggerToast(`Product "${product.productName}" deleted.`);
                    loadProducts();
                }
            } catch (err) {
                triggerToast('Failed to delete product.');
            }
        }
    };

    // Add Category Handler
    const handleAddCategorySubmit = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        try {
            const res = await addCategoryApi({
                categoryName: newCategoryName.trim(),
                description: newCategoryDesc.trim()
            });

            if (res.success) {
                triggerToast(`Category "${newCategoryName}" created successfully!`);
                setShowAddCatModal(false);
                setNewCategoryName('');
                setNewCategoryDesc('');
                loadCategories();
            }
        } catch (err) {
            triggerToast('Failed to add category.');
        }
    };

    // Review Actions
    const handleDeleteReview = async (revId) => {
        if (window.confirm('Delete this review?')) {
            try {
                const res = await deleteAdminReviewApi(revId);
                if (res.success) {
                    triggerToast('Review deleted.');
                    loadReviewsData();
                }
            } catch (err) {
                triggerToast('Failed to delete review.');
            }
        }
    };

    return (
        <Container fluid className="py-4 px-md-4">
            {/* Header Banner */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                        <FaShieldAlt className="text-primary" /> ShopVerse Admin Portal
                    </h1>
                    <p className="text-muted mb-0">System Control Center: Manage users, products, categories, reports, and reviews.</p>
                </div>
                <div className="d-flex gap-2">
                    <Button variant="outline-primary" onClick={() => navigate('/admin/verifications')} className="fw-semibold">
                        <FaUserCheck className="me-1" /> Merchant Verifications
                    </Button>
                    <Button variant="outline-danger" onClick={() => navigate('/admin/reports')} className="fw-semibold">
                        <FaFlag className="me-1" /> Reported Items ({metrics.pendingReports})
                    </Button>
                </div>
            </div>

            <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Row className="g-4">
                    {/* Left Sidebar Menu Navigation */}
                    <Col lg={3} xl={2}>
                        <Card className="border-0 shadow-sm rounded-4 p-2 bg-white sticky-top" style={{ top: '90px' }}>
                            <Nav className="flex-column nav-pills gap-1">
                                <Nav.Link eventKey="overview" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaChartLine /> Dashboard Overview
                                </Nav.Link>
                                <Nav.Link eventKey="users" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaUsers /> Manage Users
                                </Nav.Link>
                                <Nav.Link eventKey="products" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaShoppingBag /> Manage Products
                                </Nav.Link>
                                <Nav.Link eventKey="categories" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaLayerGroup /> Manage Categories
                                </Nav.Link>
                                <Nav.Link eventKey="reports" className="fw-bold d-flex align-items-center justify-content-between py-3 px-3">
                                    <span className="d-flex align-items-center gap-2"><FaFlag /> Reported Products</span>
                                    {metrics.pendingReports > 0 && <Badge bg="danger" pill>{metrics.pendingReports}</Badge>}
                                </Nav.Link>
                                <Nav.Link eventKey="reviews" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaStar /> Reviews Moderation
                                </Nav.Link>
                                <Nav.Link eventKey="notifications" className="fw-bold d-flex align-items-center gap-2 py-3 px-3">
                                    <FaBell /> System Alerts
                                </Nav.Link>
                                <hr className="my-2" />
                                <Nav.Link onClick={() => navigate('/login')} className="fw-bold text-danger d-flex align-items-center gap-2 py-2 px-3">
                                    <FaSignOutAlt /> Admin Logout
                                </Nav.Link>
                            </Nav>
                        </Card>
                    </Col>

                    {/* Right Content Area */}
                    <Col lg={9} xl={10}>
                        <Tab.Content>
                            {/* TAB 1: DASHBOARD OVERVIEW */}
                            <Tab.Pane eventKey="overview">
                                {/* 8 Metric Cards Grid */}
                                <Row className="g-3 mb-4">
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaUsers className="display-6 text-primary mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.totalUsers}</h3>
                                            <small className="text-muted fw-semibold">Total Registered Users</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaUserCheck className="display-6 text-success mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.totalSellers}</h3>
                                            <small className="text-muted fw-semibold">Active Sellers</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaUsers className="display-6 text-info mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.totalBuyers}</h3>
                                            <small className="text-muted fw-semibold">Registered Buyers</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaShoppingBag className="display-6 text-warning mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.totalProducts}</h3>
                                            <small className="text-muted fw-semibold">Total Product Listings</small>
                                        </Card>
                                    </Col>

                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaBoxes className="display-6 text-success mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.activeProducts}</h3>
                                            <small className="text-muted fw-semibold">Active Products</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaCheckCircle className="display-6 text-secondary mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.soldProducts}</h3>
                                            <small className="text-muted fw-semibold">Sold Products</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaFlag className="display-6 text-danger mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.pendingReports}</h3>
                                            <small className="text-muted fw-semibold">Pending Reports</small>
                                        </Card>
                                    </Col>
                                    <Col sm={6} md={3}>
                                        <Card className="border-0 shadow-sm rounded-4 p-3 bg-white text-center">
                                            <FaLayerGroup className="display-6 text-primary mb-2 mx-auto" />
                                            <h3 className="fw-bold mb-0 text-dark">{metrics.totalCategories}</h3>
                                            <small className="text-muted fw-semibold">Product Categories</small>
                                        </Card>
                                    </Col>
                                </Row>

                                {/* 4 Visual Analytics Progress Charts */}
                                <Row className="g-4 mb-4">
                                    <Col lg={6}>
                                        <Card className="border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                                            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                                                <FaChartPie className="text-primary" /> Products Distribution by Category
                                            </h5>
                                            <div className="d-flex flex-column gap-3">
                                                {categoryDistribution.map((cat, idx) => {
                                                    const percent = metrics.totalProducts > 0 ? Math.round((cat.count / metrics.totalProducts) * 100) : 0;
                                                    return (
                                                        <div key={idx}>
                                                            <div className="d-flex justify-content-between small fw-bold mb-1">
                                                                <span>{cat.name}</span>
                                                                <span>{cat.count} listings ({percent}%)</span>
                                                            </div>
                                                            <ProgressBar now={percent} variant="primary" className="rounded-pill" style={{ height: '8px' }} />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </Card>
                                    </Col>

                                    <Col lg={6}>
                                        <Card className="border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                                            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                                                <FaChartLine className="text-success" /> Monthly Activity Overview
                                            </h5>
                                            <div className="d-flex flex-column gap-3 small">
                                                <div>
                                                    <div className="d-flex justify-content-between fw-bold mb-1">
                                                        <span>Monthly User Registrations</span>
                                                        <span>+85 New Users</span>
                                                    </div>
                                                    <ProgressBar now={85} variant="success" className="rounded-pill" style={{ height: '8px' }} />
                                                </div>
                                                <div>
                                                    <div className="d-flex justify-content-between fw-bold mb-1">
                                                        <span>Monthly Product Listings</span>
                                                        <span>+140 Items</span>
                                                    </div>
                                                    <ProgressBar now={70} variant="warning" className="rounded-pill" style={{ height: '8px' }} />
                                                </div>
                                                <div>
                                                    <div className="d-flex justify-content-between fw-bold mb-1">
                                                        <span>Monthly Sales GMV Overview (₹)</span>
                                                        <span>{formatINR(485000)}</span>
                                                    </div>
                                                    <ProgressBar now={90} variant="info" className="rounded-pill" style={{ height: '8px' }} />
                                                </div>
                                            </div>
                                        </Card>
                                    </Col>
                                </Row>
                            </Tab.Pane>

                            {/* TAB 2: MANAGE USERS */}
                            <Tab.Pane eventKey="users">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold mb-0 text-dark">User Management ({users.length})</h5>
                                        <Button variant="outline-primary" size="sm" onClick={() => loadUsers()} className="fw-bold">
                                            Refresh Users
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className="p-0">
                                        <div className="table-responsive">
                                            <Table hover align="middle" className="mb-0">
                                                <thead className="table-light small text-secondary fw-semibold">
                                                    <tr>
                                                        <th className="ps-4">User Profile</th>
                                                        <th>Email</th>
                                                        <th>Role</th>
                                                        <th>Verification</th>
                                                        <th>Account Status</th>
                                                        <th className="text-end pe-4">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {users.map((u) => (
                                                        <tr key={u.id}>
                                                            <td className="ps-4 py-3">
                                                                <div className="d-flex align-items-center gap-3">
                                                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px' }}>
                                                                        {u.fullName?.charAt(0) || 'U'}
                                                                    </div>
                                                                    <div>
                                                                        <div className="fw-bold text-dark">{u.fullName}</div>
                                                                        <small className="text-muted">Registered {new Date(u.createdAt).toLocaleDateString()}</small>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="text-secondary small">{u.email}</td>
                                                            <td>
                                                                <Badge bg={u.role === 'Admin' ? 'danger' : u.role === 'Seller' ? 'warning' : 'info'} className={u.role === 'Seller' ? 'text-dark' : ''}>
                                                                    {u.role}
                                                                </Badge>
                                                            </td>
                                                            <td>
                                                                {u.isVerified ? (
                                                                    <Badge bg="success"><FaCheckCircle className="me-1" /> Verified</Badge>
                                                                ) : (
                                                                    <Badge bg="secondary">Unverified</Badge>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <Badge bg={u.accountStatus === 'Active' ? 'success' : 'danger'}>
                                                                    {u.accountStatus || 'Active'}
                                                                </Badge>
                                                            </td>
                                                            <td className="text-end pe-4">
                                                                <div className="d-flex justify-content-end gap-1">
                                                                    <Button
                                                                        variant={u.accountStatus === 'Active' ? 'outline-warning' : 'outline-success'}
                                                                        size="sm"
                                                                        onClick={() => handleToggleUserStatus(u)}
                                                                    >
                                                                        {u.accountStatus === 'Active' ? 'Deactivate' : 'Activate'}
                                                                    </Button>
                                                                    <Button
                                                                        variant="outline-danger"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteUser(u)}
                                                                    >
                                                                        <FaTrash />
                                                                    </Button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>

                            {/* TAB 3: MANAGE PRODUCTS */}
                            <Tab.Pane eventKey="products">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold mb-0 text-dark">Product Catalog Moderation ({products.length})</h5>
                                        <Button variant="outline-primary" size="sm" onClick={() => loadProducts()} className="fw-bold">
                                            Refresh Products
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className="p-0">
                                        <div className="table-responsive">
                                            <Table hover align="middle" className="mb-0">
                                                <thead className="table-light small text-secondary fw-semibold">
                                                    <tr>
                                                        <th className="ps-4">Product</th>
                                                        <th>Seller</th>
                                                        <th>Category</th>
                                                        <th>Price (₹)</th>
                                                        <th>Status</th>
                                                        <th className="text-end pe-4">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {products.map((p) => {
                                                        let mainImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=80';
                                                        try {
                                                            const parsed = typeof p.productImages === 'string' ? JSON.parse(p.productImages) : p.productImages;
                                                            if (parsed && parsed.length > 0) mainImg = parsed[0];
                                                        } catch (e) {}

                                                        return (
                                                            <tr key={p.id}>
                                                                <td className="ps-4 py-3">
                                                                    <div className="d-flex align-items-center gap-3">
                                                                        <img src={mainImg} alt={p.productName} className="rounded-3 object-fit-cover border" style={{ width: '45px', height: '45px' }} />
                                                                        <div>
                                                                            <div className="fw-bold text-dark text-truncate" style={{ maxWidth: '180px' }}>{p.productName}</div>
                                                                            {p.isFeatured && <Badge bg="warning" className="text-dark" style={{ fontSize: '10px' }}>Featured</Badge>}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="text-secondary small">{p.seller?.fullName || 'ShopVerse Merchant'}</td>
                                                                <td className="small">{p.category?.categoryName || 'General'}</td>
                                                                <td className="fw-bold text-primary">{formatINR(p.price)}</td>
                                                                <td>
                                                                    <Badge bg={p.status === 'Available' ? 'success' : 'secondary'}>{p.status}</Badge>
                                                                </td>
                                                                <td className="text-end pe-4">
                                                                    <div className="d-flex justify-content-end gap-1">
                                                                        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/products/${p.id}`)}>
                                                                            <FaEye />
                                                                        </Button>
                                                                        <Button variant={p.isFeatured ? 'warning' : 'outline-warning'} size="sm" onClick={() => handleToggleFeatured(p)}>
                                                                            <FaStar />
                                                                        </Button>
                                                                        <Button variant="outline-danger" size="sm" onClick={() => handleDeleteProduct(p)}>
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
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>

                            {/* TAB 4: MANAGE CATEGORIES */}
                            <Tab.Pane eventKey="categories">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold mb-0 text-dark">Category Management ({categories.length})</h5>
                                        <Button variant="primary" size="sm" onClick={() => setShowAddCatModal(true)} className="fw-bold">
                                            <FaPlus className="me-1" /> Add Category
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className="p-0">
                                        <div className="table-responsive">
                                            <Table hover align="middle" className="mb-0">
                                                <thead className="table-light small text-secondary fw-semibold">
                                                    <tr>
                                                        <th className="ps-4">Category Name</th>
                                                        <th>Slug</th>
                                                        <th>Total Products Listed</th>
                                                        <th className="text-end pe-4">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {categories.map((c) => (
                                                        <tr key={c.id}>
                                                            <td className="ps-4 py-3 fw-bold text-dark">
                                                                <FaLayerGroup className="me-2 text-primary" /> {c.categoryName}
                                                            </td>
                                                            <td className="text-muted small">{c.slug || c.categoryName.toLowerCase().replace(/\s+/g, '-')}</td>
                                                            <td>
                                                                <Badge bg="info" className="px-3 py-2 fs-6">{c.productCount || 0} Products</Badge>
                                                            </td>
                                                            <td className="text-end pe-4">
                                                                <Button variant="outline-danger" size="sm" onClick={async () => {
                                                                    if (window.confirm(`Delete category "${c.categoryName}"?`)) {
                                                                        await deleteCategoryApi(c.id);
                                                                        triggerToast('Category deleted.');
                                                                        loadCategories();
                                                                    }
                                                                }}>
                                                                    <FaTrash />
                                                                </Button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>

                            {/* TAB 5: REPORTED PRODUCTS */}
                            <Tab.Pane eventKey="reports">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold mb-0 text-dark">Reported Products Moderation ({reports.length})</h5>
                                        <Button variant="outline-danger" size="sm" onClick={() => navigate('/admin/reports')} className="fw-bold">
                                            Open Moderation View
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className="p-4">
                                        <Alert variant="warning" className="d-flex align-items-center gap-2 mb-0 shadow-sm">
                                            <FaExclamationTriangle className="fs-4" />
                                            <div>
                                                <strong>Flagged Listings Alert:</strong> {reports.length} report(s) submitted by buyers. Inspect product details or remove listings violating marketplace terms.
                                            </div>
                                        </Alert>
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>

                            {/* TAB 6: REVIEWS MODERATION */}
                            <Tab.Pane eventKey="reviews">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom">
                                        <h5 className="fw-bold mb-0 text-dark">Customer Reviews Feed ({reviews.length})</h5>
                                    </Card.Header>
                                    <Card.Body className="p-0">
                                        <div className="table-responsive">
                                            <Table hover align="middle" className="mb-0">
                                                <thead className="table-light small text-secondary fw-semibold">
                                                    <tr>
                                                        <th className="ps-4">Buyer</th>
                                                        <th>Product</th>
                                                        <th>Rating</th>
                                                        <th>Review Comment</th>
                                                        <th className="text-end pe-4">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {reviews.map((r) => (
                                                        <tr key={r.id}>
                                                            <td className="ps-4 py-3 fw-bold text-dark">{r.user?.fullName || 'Buyer'}</td>
                                                            <td className="small text-primary">{r.product?.productName || 'ShopVerse Item'}</td>
                                                            <td>
                                                                <span className="text-warning fw-bold">{r.rating} ★</span>
                                                            </td>
                                                            <td className="small text-secondary text-truncate" style={{ maxWidth: '300px' }}>
                                                                {r.reviewDescription || r.comment}
                                                            </td>
                                                            <td className="text-end pe-4">
                                                                <Button variant="outline-danger" size="sm" onClick={() => handleDeleteReview(r.id)}>
                                                                    <FaTrash />
                                                                </Button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>

                            {/* TAB 7: SYSTEM ALERTS */}
                            <Tab.Pane eventKey="notifications">
                                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                                    <Card.Header className="bg-white p-4 border-bottom">
                                        <h5 className="fw-bold mb-0 text-dark">Recent System Notifications</h5>
                                    </Card.Header>
                                    <Card.Body className="p-4">
                                        {recentNotifications.map((n) => (
                                            <div key={n.id} className="p-3 border-bottom d-flex align-items-center gap-3">
                                                <FaBell className="text-primary fs-4" />
                                                <div>
                                                    <strong className="d-block text-dark">{n.title}</strong>
                                                    <small className="text-secondary">{n.message}</small>
                                                </div>
                                            </div>
                                        ))}
                                    </Card.Body>
                                </Card>
                            </Tab.Pane>
                        </Tab.Content>
                    </Col>
                </Row>
            </Tab.Container>

            {/* Add Category Modal */}
            <Modal show={showAddCatModal} onHide={() => setShowAddCatModal(false)} centered>
                <Form onSubmit={handleAddCategorySubmit}>
                    <Modal.Header closeButton className="bg-primary text-white">
                        <Modal.Title className="fs-5 fw-bold"><FaLayerGroup className="me-2" /> Add New Category</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="py-4">
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Category Name <span className="text-danger">*</span></Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Electronics, Fashion, Automotive..."
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                required
                                className="py-2 shadow-none"
                            />
                        </Form.Group>
                        <Form.Group className="mb-2">
                            <Form.Label className="fw-semibold">Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Describe items included in this category..."
                                value={newCategoryDesc}
                                onChange={(e) => setNewCategoryDesc(e.target.value)}
                                className="shadow-none"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowAddCatModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" className="px-4 fw-bold">Create Category</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Toast Feedback */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={3500} autohide bg="primary" className="text-white">
                    <Toast.Header closeButton={false} className="bg-primary text-white fw-bold">
                        <FaShieldAlt className="me-2" /> ShopVerse Admin
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default AdminDashboard;
