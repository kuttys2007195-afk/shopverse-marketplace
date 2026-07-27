import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, InputGroup, Button, Card, Spinner, Pagination, Badge } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import {
    FaSearch,
    FaSortAmountDown,
    FaUndo,
    FaBoxOpen,
    FaSlidersH
} from 'react-icons/fa';
import { searchProductsApi } from '../api/productApi';
import { getCategories } from '../api/categoryApi';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Query parameters from URL
    const urlCategory = searchParams.get('category') || '';
    const urlSearch = searchParams.get('search') || searchParams.get('q') || '';

    // State management for data
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filter controls
    const [search, setSearch] = useState(urlSearch);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [condition, setCondition] = useState('all');
    const [stateFilter, setStateFilter] = useState('');
    const [cityFilter, setCityFilter] = useState('');
    const [availabilityStatus, setAvailabilityStatus] = useState('all');
    const [sort, setSort] = useState('latest');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);

    // Selected Product for Detail Modal
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    // Wishlist state tracking
    const [wishlistItems, setWishlistItems] = useState({});

    // Helper for INR currency format
    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    // Load categories for dropdown filter
    useEffect(() => {
        const fetchCategoriesList = async () => {
            try {
                const res = await getCategories();
                if (res.success) {
                    setCategories(res.data || []);
                    if (urlCategory) {
                        const matchedCat = (res.data || []).find(
                            c => c.categoryName.toLowerCase() === urlCategory.toLowerCase()
                        );
                        if (matchedCat) {
                            setSelectedCategory(matchedCat.id);
                        }
                    }
                }
            } catch (err) {
                console.error('Error fetching categories for filter:', err);
            }
        };
        fetchCategoriesList();
    }, [urlCategory]);

    // Fetch products based on active filters
    const loadProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const params = {
                page,
                limit: 12,
                sort
            };

            if (search.trim()) params.keyword = search.trim();
            if (selectedCategory && selectedCategory !== 'all') params.category = selectedCategory;
            if (minPrice !== '') params.minPrice = minPrice;
            if (maxPrice !== '') params.maxPrice = maxPrice;
            if (condition && condition !== 'all') params.condition = condition;
            if (stateFilter.trim()) params.state = stateFilter.trim();
            if (cityFilter.trim()) params.city = cityFilter.trim();
            if (availabilityStatus && availabilityStatus !== 'all') params.status = availabilityStatus;

            const res = await searchProductsApi(params);

            if (res.success) {
                setProducts(res.data || []);
                setTotalPages(res.totalPages || 1);
                setTotalProducts(res.total || 0);
            } else {
                setError(res.message || 'Failed to load products.');
            }
        } catch (err) {
            console.error('Fetch products error:', err);
            setError(err.response?.data?.message || 'Error connecting to server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Reload products whenever filters or pagination change
    useEffect(() => {
        loadProducts();
    }, [page, selectedCategory, condition, availabilityStatus, sort]);

    // Instant Search while typing (debounce handled by manual submit or blur)
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        loadProducts();
    };

    // Clear search input
    const handleClearSearch = () => {
        setSearch('');
        setPage(1);
        loadProducts();
    };

    // Apply Location & Price Filters
    const handleApplyFilters = (e) => {
        e.preventDefault();
        setPage(1);
        loadProducts();
    };

    // Reset All Filters
    const handleResetFilters = () => {
        setSearch('');
        setSelectedCategory('all');
        setMinPrice('');
        setMaxPrice('');
        setCondition('all');
        setStateFilter('');
        setCityFilter('');
        setAvailabilityStatus('all');
        setSort('latest');
        setPage(1);
        setSearchParams({});
    };

    // Open detail modal
    const handleViewDetails = (product) => {
        setSelectedProduct(product);
        setShowDetailModal(true);
    };

    // Wishlist Toggle
    const handleToggleWishlist = (product, isAdded) => {
        setWishlistItems(prev => ({
            ...prev,
            [product.id]: isAdded
        }));
    };

    // Check if any filter is active
    const activeCatName = categories.find(c => String(c.id) === String(selectedCategory))?.categoryName;
    const hasActiveFilters = Boolean(
        search.trim() ||
        (selectedCategory && selectedCategory !== 'all') ||
        minPrice ||
        maxPrice ||
        (condition && condition !== 'all') ||
        stateFilter.trim() ||
        cityFilter.trim() ||
        (availabilityStatus && availabilityStatus !== 'all')
    );

    return (
        <Container className="py-5">
            {/* Header Title */}
            <div className="mb-4">
                <h1 className="fw-bold fs-2 d-flex align-items-center gap-2">
                    <FaBoxOpen className="text-primary" /> Product Marketplace & Search
                </h1>
                <p className="text-muted mb-0">
                    Search and filter products by category, price, condition, state, city, and availability across India
                </p>
            </div>

            <Row className="g-4">
                {/* Sidebar Filter Controls (Col-lg-3) */}
                <Col lg={3}>
                    <Card className="border-0 shadow-sm rounded-4 p-3 mb-4 sticky-lg-top" style={{ top: '90px' }}>
                        <Card.Body className="p-0">
                            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-dark">
                                    <FaSlidersH className="text-primary" /> Filter Options
                                </h5>
                                {hasActiveFilters && (
                                    <Button
                                        variant="link"
                                        className="text-danger p-0 text-decoration-none small d-flex align-items-center gap-1"
                                        onClick={handleResetFilters}
                                    >
                                        <FaUndo className="fs-7" /> Reset All
                                    </Button>
                                )}
                            </div>

                            <Form onSubmit={handleApplyFilters}>
                                {/* Category Filter */}
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold small text-secondary">Category</Form.Label>
                                    <Form.Select
                                        value={selectedCategory}
                                        onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                                        className="rounded-3 shadow-none"
                                    >
                                        <option value="all">All Categories</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>
                                                {c.categoryName} ({c.productCount ?? 0})
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                {/* Price Range Filter (in ₹) */}
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold small text-secondary">Price Range (₹)</Form.Label>
                                    <Row className="g-2">
                                        <Col>
                                            <Form.Control
                                                type="number"
                                                placeholder="Min ₹"
                                                min="0"
                                                value={minPrice}
                                                onChange={(e) => setMinPrice(e.target.value)}
                                                className="rounded-3 shadow-none"
                                            />
                                        </Col>
                                        <Col>
                                            <Form.Control
                                                type="number"
                                                placeholder="Max ₹"
                                                min="0"
                                                value={maxPrice}
                                                onChange={(e) => setMaxPrice(e.target.value)}
                                                className="rounded-3 shadow-none"
                                            />
                                        </Col>
                                    </Row>
                                </Form.Group>

                                {/* Product Condition Filter */}
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold small text-secondary">Condition</Form.Label>
                                    <Form.Select
                                        value={condition}
                                        onChange={(e) => { setCondition(e.target.value); setPage(1); }}
                                        className="rounded-3 shadow-none"
                                    >
                                        <option value="all">All Conditions</option>
                                        <option value="New">Brand New</option>
                                        <option value="Used">Pre-Owned / Used</option>
                                    </Form.Select>
                                </Form.Group>

                                {/* Availability Status Filter */}
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold small text-secondary">Availability</Form.Label>
                                    <Form.Select
                                        value={availabilityStatus}
                                        onChange={(e) => { setAvailabilityStatus(e.target.value); setPage(1); }}
                                        className="rounded-3 shadow-none"
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="Available">Available</option>
                                        <option value="Reserved">Reserved</option>
                                        <option value="Sold">Sold</option>
                                    </Form.Select>
                                </Form.Group>

                                {/* State & City Filters */}
                                <Form.Group className="mb-2">
                                    <Form.Label className="fw-semibold small text-secondary">State & City</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Filter by State (e.g. MH)"
                                        value={stateFilter}
                                        onChange={(e) => setStateFilter(e.target.value)}
                                        className="rounded-3 shadow-none mb-2"
                                    />
                                    <Form.Control
                                        type="text"
                                        placeholder="Filter by City (e.g. Mumbai)"
                                        value={cityFilter}
                                        onChange={(e) => setCityFilter(e.target.value)}
                                        className="rounded-3 shadow-none"
                                    />
                                </Form.Group>

                                <Button
                                    variant="outline-primary"
                                    type="submit"
                                    size="sm"
                                    className="w-100 mt-3 rounded-3 fw-semibold"
                                >
                                    Apply Filters
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Main Content Area (Col-lg-9) */}
                <Col lg={9}>
                    {/* Top Search Bar & Sort Toolbar */}
                    <Card className="border-0 shadow-sm rounded-4 p-3 mb-4">
                        <Row className="g-3 align-items-center">
                            {/* Search Form with Instant Clear */}
                            <Col md={7}>
                                <Form onSubmit={handleSearchSubmit}>
                                    <InputGroup className="rounded-3 overflow-hidden border">
                                        <InputGroup.Text className="bg-white border-0 ps-3">
                                            <FaSearch className="text-muted" />
                                        </InputGroup.Text>
                                        <Form.Control
                                            type="text"
                                            placeholder="Search products by name or brand..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="border-0 shadow-none py-2"
                                        />
                                        {search && (
                                            <Button variant="link" className="text-muted border-0 pe-3 text-decoration-none" onClick={handleClearSearch}>
                                                <FaTimesCircle />
                                            </Button>
                                        )}
                                        <Button variant="primary" type="submit" className="px-4 fw-bold">
                                            Search
                                        </Button>
                                    </InputGroup>
                                </Form>
                            </Col>

                            {/* Sort Dropdown */}
                            <Col md={5} className="d-flex align-items-center justify-content-md-end gap-2">
                                <span className="small text-muted text-nowrap d-flex align-items-center gap-1">
                                    <FaSortAmountDown className="text-primary" /> Sort:
                                </span>
                                <Form.Select
                                    value={sort}
                                    onChange={(e) => { setSort(e.target.value); setPage(1); }}
                                    className="rounded-3 shadow-none w-auto py-2"
                                >
                                    <option value="latest">Latest Products</option>
                                    <option value="oldest">Oldest Products</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                    <option value="rating">Highest Rated</option>
                                </Form.Select>
                            </Col>
                        </Row>

                        {/* Active Filters Pills Display Bar */}
                        {hasActiveFilters && (
                            <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top">
                                <span className="small fw-semibold text-muted">Active Filters:</span>
                                {search.trim() && (
                                    <Badge bg="light" className="text-dark border px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Keyword: "{search}" <FaTimesCircle className="cursor-pointer text-secondary ms-1" onClick={handleClearSearch} />
                                    </Badge>
                                )}
                                {activeCatName && (
                                    <Badge bg="primary" className="px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Category: {activeCatName} <FaTimesCircle className="cursor-pointer text-white ms-1" onClick={() => setSelectedCategory('all')} />
                                    </Badge>
                                )}
                                {(minPrice || maxPrice) && (
                                    <Badge bg="success" className="px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Price: {minPrice ? `₹${minPrice}` : '₹0'} - {maxPrice ? `₹${maxPrice}` : 'Any'} <FaTimesCircle className="cursor-pointer text-white ms-1" onClick={() => { setMinPrice(''); setMaxPrice(''); }} />
                                    </Badge>
                                )}
                                {condition !== 'all' && (
                                    <Badge bg="info" className="px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Condition: {condition} <FaTimesCircle className="cursor-pointer text-white ms-1" onClick={() => setCondition('all')} />
                                    </Badge>
                                )}
                                {availabilityStatus !== 'all' && (
                                    <Badge bg="warning" className="text-dark px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Status: {availabilityStatus} <FaTimesCircle className="cursor-pointer text-dark ms-1" onClick={() => setAvailabilityStatus('all')} />
                                    </Badge>
                                )}
                                {(stateFilter.trim() || cityFilter.trim()) && (
                                    <Badge bg="secondary" className="px-3 py-2 rounded-pill d-flex align-items-center gap-1">
                                        Location: {cityFilter || stateFilter} <FaTimesCircle className="cursor-pointer text-white ms-1" onClick={() => { setStateFilter(''); setCityFilter(''); }} />
                                    </Badge>
                                )}
                            </div>
                        )}
                    </Card>

                    {/* Results Counter Banner */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="text-muted fw-semibold">
                            Showing <strong className="text-dark">{products.length}</strong> of <strong className="text-dark">{totalProducts}</strong> products found
                        </span>
                    </div>

                    {/* Loading State */}
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
                            <p className="mt-3 text-muted fw-semibold">Searching product listings...</p>
                        </div>
                    ) : products.length === 0 ? (
                        /* Empty State: No Products Found */
                        <Card className="text-center p-5 border-0 shadow-sm rounded-4 my-4">
                            <Card.Body>
                                <FaBoxOpen className="text-muted mb-3 display-3 opacity-50" />
                                <h4 className="fw-bold">No Products Found</h4>
                                <p className="text-muted">
                                    We couldn't find any products matching your selected search or filter criteria.
                                </p>
                                <Button variant="primary" onClick={handleResetFilters} className="mt-2 px-4 py-2 fw-bold">
                                    <FaUndo className="me-2" /> Reset All Filters
                                </Button>
                            </Card.Body>
                        </Card>
                    ) : (
                        /* Product Cards Grid */
                        <>
                            <Row className="row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-xl-4 g-4 mb-4">
                                {products.map(product => (
                                    <Col key={product.id}>
                                        <ProductCard
                                            product={product}
                                            onViewDetails={handleViewDetails}
                                            isWishlisted={Boolean(wishlistItems[product.id])}
                                            onToggleWishlist={handleToggleWishlist}
                                        />
                                    </Col>
                                ))}
                            </Row>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="d-flex justify-content-center mt-4">
                                    <Pagination className="shadow-sm">
                                        <Pagination.Prev
                                            disabled={page === 1}
                                            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                        />
                                        {[...Array(totalPages)].map((_, i) => (
                                            <Pagination.Item
                                                key={i + 1}
                                                active={i + 1 === page}
                                                onClick={() => setPage(i + 1)}
                                            >
                                                {i + 1}
                                            </Pagination.Item>
                                        ))}
                                        <Pagination.Next
                                            disabled={page === totalPages}
                                            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                                        />
                                    </Pagination>
                                </div>
                            )}
                        </>
                    )}
                </Col>
            </Row>

            {/* Product Detail Modal */}
            <ProductDetailModal
                show={showDetailModal}
                handleClose={() => setShowDetailModal(false)}
                product={selectedProduct}
            />
        </Container>
    );
};

export default Products;
