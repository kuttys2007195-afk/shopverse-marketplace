import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { FaStar, FaShoppingCart, FaHeart, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import ProductDetailModal from '../ProductDetailModal';
import { getProducts } from '../../api/productApi';

const defaultProducts = [
    {
        id: 1,
        productName: 'Noise Cancelling Headphones',
        price: 24999,
        rating: 4.8,
        reviews: 124,
        tag: 'Bestseller',
        productImages: JSON.stringify(['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80']),
        description: 'Immerse yourself in pure sound with industry-leading noise cancelling wireless headphones.',
        productCondition: 'New',
        location: 'Mumbai, MH',
        category: { categoryName: 'Electronics' },
        seller: { fullName: 'AudioPro Official' }
    },
    {
        id: 2,
        productName: 'Minimalist Smartwatch',
        price: 14999,
        rating: 4.6,
        reviews: 89,
        tag: 'New',
        productImages: JSON.stringify(['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80']),
        description: 'Sleek and stylish smartwatch featuring fitness tracking, heart rate monitoring, and 7-day battery life.',
        productCondition: 'New',
        location: 'Bangalore, KA',
        category: { categoryName: 'Electronics' },
        seller: { fullName: 'TechPulse Store' }
    },
    {
        id: 3,
        productName: '4K Ultra HD Camera',
        price: 74999,
        rating: 4.9,
        reviews: 342,
        tag: '',
        productImages: JSON.stringify(['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80']),
        description: 'Professional 4K digital camera capturing breathtaking image detail and stunning cinematic videos.',
        productCondition: 'New',
        location: 'Delhi, DL',
        category: { categoryName: 'Electronics' },
        seller: { fullName: 'CineGear Hub' }
    },
    {
        id: 4,
        productName: 'Ergonomic Office Chair',
        price: 12999,
        rating: 4.5,
        reviews: 56,
        tag: 'Sale',
        productImages: JSON.stringify(['https://images.unsplash.com/photo-1580481072645-022f9a6d127b?w=600&auto=format&fit=crop&q=80']),
        description: 'Premium mesh ergonomic chair designed for maximum posture support and all-day comfort.',
        productCondition: 'New',
        location: 'Pune, MH',
        category: { categoryName: 'Home & Kitchen' },
        seller: { fullName: 'Comfort Living' }
    }
];

const formatINR = (price) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(price || 0);
};

const getProductImage = (p) => {
    if (p.productImages) {
        try {
            const parsed = typeof p.productImages === 'string' ? JSON.parse(p.productImages) : p.productImages;
            if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
            if (typeof parsed === 'string') return parsed;
        } catch (e) {
            return p.productImages;
        }
    }
    return p.image || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
};

const TrendingProducts = () => {
    const navigate = useNavigate();
    const [productList, setProductList] = useState(defaultProducts);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [wishlist, setWishlist] = useState({});

    useEffect(() => {
        const fetchTrending = async () => {
            try {
                const res = await getProducts({ limit: 4 });
                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    setProductList(res.data);
                }
            } catch (err) {
                console.log('Using default trending products');
            }
        };
        fetchTrending();
    }, []);

    const handleProductClick = (product) => {
        setSelectedProduct(product);
        setShowModal(true);
    };

    const toggleWishlist = (e, productId) => {
        e.stopPropagation();
        setWishlist((prev) => ({
            ...prev,
            [productId]: !prev[productId]
        }));
    };

    return (
        <Container className="mb-5">
            <div className="d-flex justify-content-between align-items-end mb-4 border-bottom pb-2">
                <h3 className="fw-bold mb-0">Trending Products</h3>
                <Button variant="link" onClick={() => navigate('/products')} className="text-decoration-none fw-semibold p-0">
                    See all deals &rarr;
                </Button>
            </div>

            <Row className="g-4">
                {productList.map((p) => {
                    const imgSrc = getProductImage(p);
                    const name = p.productName || p.name;
                    const rating = p.rating || 4.8;
                    const reviews = p.reviews || (p.reviewsCount ?? 100);
                    const isWishlisted = !!wishlist[p.id];

                    return (
                        <Col xs={12} sm={6} md={3} key={p.id}>
                            <Card className="h-100 border shadow-sm product-card overflow-hidden">
                                <div
                                    className="position-relative bg-light"
                                    style={{ height: '200px', cursor: 'pointer' }}
                                    onClick={() => handleProductClick(p)}
                                >
                                    {p.tag && (
                                        <Badge bg={p.tag === 'Sale' ? 'danger' : 'success'} className="position-absolute top-0 start-0 m-2 px-2 py-1 z-1">
                                            {p.tag}
                                        </Badge>
                                    )}
                                    <Button
                                        variant="light"
                                        className={`position-absolute top-0 end-0 m-2 rounded-circle shadow-sm bg-white border-0 p-2 d-flex align-items-center justify-content-center z-1 ${isWishlisted ? 'text-danger' : 'text-muted'}`}
                                        style={{ width: '35px', height: '35px' }}
                                        aria-label="Favorite"
                                        onClick={(e) => toggleWishlist(e, p.id)}
                                    >
                                        <FaHeart />
                                    </Button>
                                    <Card.Img
                                        variant="top"
                                        src={imgSrc}
                                        alt={name}
                                        className="w-100 h-100 object-fit-cover product-img"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80';
                                        }}
                                    />
                                </div>
                                <Card.Body className="d-flex flex-column">
                                    <h6
                                        className="card-title text-truncate fw-bold mb-1 cursor-pointer"
                                        title={name}
                                        onClick={() => handleProductClick(p)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        {name}
                                    </h6>
                                    <div className="d-flex align-items-center mb-2">
                                        <FaStar className="text-warning me-1" size={14} />
                                        <span className="fw-bold me-1 text-dark" style={{ fontSize: '0.9rem' }}>{rating}</span>
                                        <span
                                            className="text-primary text-decoration-underline"
                                            style={{ fontSize: '0.8rem', cursor: 'pointer' }}
                                            onClick={() => handleProductClick(p)}
                                        >
                                            {reviews} reviews
                                        </span>
                                    </div>
                                    <div className="mt-auto d-flex align-items-center justify-content-between pt-2">
                                        <span className="fs-5 fw-bold text-primary">{formatINR(p.price)}</span>
                                        <Button
                                            variant="warning"
                                            size="sm"
                                            className="rounded-pill px-3 fw-bold shadow-sm d-flex align-items-center gap-1"
                                            onClick={() => handleProductClick(p)}
                                        >
                                            <FaEye /> View
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    );
                })}
            </Row>

            <ProductDetailModal
                show={showModal}
                handleClose={() => setShowModal(false)}
                product={selectedProduct}
            />

            <style>{`
                .product-card { transition: all 0.3s ease; }
                .product-card:hover { transform: translateY(-5px); box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important; border-color: #ffc107 !important; }
                .product-img { transition: transform 0.3s ease; }
                .product-card:hover .product-img { transform: scale(1.05); }
                .cursor-pointer { cursor: pointer; }
            `}</style>
        </Container>
    );
};

export default TrendingProducts;

