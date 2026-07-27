import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, NavDropdown, Badge, Button } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    FaUserCircle,
    FaLayerGroup,
    FaPlusCircle,
    FaHeart,
    FaHandHoldingUsd,
    FaComments,
    FaBell,
    FaShieldAlt,
    FaUserCheck,
    FaFlag,
    FaChartLine,
    FaSignOutAlt,
    FaShoppingBag,
    FaStore
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { fetchNotificationsApi, markAllReadApi } from '../api/notificationApi';

const Navigation = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, isBuyer, isSeller, isAdmin, logout } = useAuth();
    const { unreadCount: socketUnreadCount, latestNotification } = useSocket();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const loadBellNotifications = async () => {
        if (!isAuthenticated) return;
        try {
            const res = await fetchNotificationsApi({ limit: 10 });
            if (res.success) {
                setNotifications(res.data || []);
                setUnreadCount(res.unreadCount || 0);
            }
        } catch (err) {
            console.error('Error fetching bell notifications:', err);
        }
    };

    useEffect(() => {
        loadBellNotifications();
    }, [isAuthenticated]);

    // Keep unreadCount updated when Socket.io triggers an event
    useEffect(() => {
        if (socketUnreadCount !== undefined) {
            setUnreadCount(socketUnreadCount);
        }
    }, [socketUnreadCount]);

    useEffect(() => {
        if (latestNotification) {
            setNotifications(prev => [latestNotification.notification || latestNotification, ...prev.slice(0, 9)]);
            setUnreadCount(prev => prev + 1);
        }
    }, [latestNotification]);

    const handleMarkAllRead = async (e) => {
        e.stopPropagation();
        try {
            const res = await markAllReadApi();
            if (res.success) {
                setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                setUnreadCount(0);
            }
        } catch (err) {
            console.error('Error marking all read:', err);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg" sticky="top" className="shadow-sm py-2">
            <Container>
                <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 d-flex align-items-center gap-2">
                    <span className="bg-primary text-white rounded-3 px-2 py-1 fs-5">SV</span> ShopVerse
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />

                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link as={NavLink} to="/">Home</Nav.Link>
                        <Nav.Link as={NavLink} to="/categories" className="d-flex align-items-center gap-1">
                            <FaLayerGroup size={14} /> Categories
                        </Nav.Link>
                        <Nav.Link as={NavLink} to="/products">Products</Nav.Link>

                        {isAuthenticated && (
                            <>
                                <Nav.Link as={NavLink} to="/wishlist" className="d-flex align-items-center gap-1">
                                    <FaHeart className="text-danger" size={14} /> Wishlist
                                </Nav.Link>
                                <Nav.Link as={NavLink} to="/offers" className="d-flex align-items-center gap-1">
                                    <FaHandHoldingUsd className="text-warning" size={14} /> Offers
                                </Nav.Link>
                                <Nav.Link as={NavLink} to="/messages" className="d-flex align-items-center gap-1">
                                    <FaComments className="text-info" size={14} /> Messages
                                </Nav.Link>
                            </>
                        )}
                    </Nav>

                    <Nav className="align-items-center gap-2">
                        {isAuthenticated ? (
                            <>
                                {/* Notification Bell Dropdown */}
                                <NavDropdown
                                    title={
                                        <span className="position-relative d-inline-flex align-items-center px-2 py-1">
                                            <FaBell size={18} className="text-light" />
                                            {unreadCount > 0 && (
                                                <Badge
                                                    bg="danger"
                                                    pill
                                                    className="position-absolute top-0 start-100 translate-middle shadow-sm"
                                                    style={{ fontSize: '10px' }}
                                                >
                                                    {unreadCount}
                                                </Badge>
                                            )}
                                        </span>
                                    }
                                    id="notification-bell-dropdown"
                                    align="end"
                                    className="me-1"
                                >
                                    <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light" style={{ width: '320px' }}>
                                        <span className="fw-bold small text-dark">Notifications ({unreadCount} Unread)</span>
                                        {unreadCount > 0 && (
                                            <Button variant="link" size="sm" className="p-0 text-primary small text-decoration-none" onClick={handleMarkAllRead}>
                                                Mark Read
                                            </Button>
                                        )}
                                    </div>

                                    <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                                        {notifications.length === 0 ? (
                                            <div className="text-center py-4 text-muted small">No recent notifications</div>
                                        ) : (
                                            notifications.map((n) => (
                                                <NavDropdown.Item
                                                    key={n.id}
                                                    onClick={() => navigate('/notifications')}
                                                    className={`p-2 border-bottom text-wrap ${!n.isRead ? 'bg-light-subtle fw-semibold' : ''}`}
                                                >
                                                    <div>
                                                        <div className="small fw-bold text-dark">{n.title}</div>
                                                        <small className="text-secondary d-block text-truncate" style={{ maxWidth: '240px' }}>
                                                            {n.message}
                                                        </small>
                                                    </div>
                                                </NavDropdown.Item>
                                            ))
                                        )}
                                    </div>

                                    <div className="p-2 border-top text-center bg-white">
                                        <Button variant="primary" size="sm" className="w-100 fw-semibold" onClick={() => navigate('/notifications')}>
                                            View All Notifications
                                        </Button>
                                    </div>
                                </NavDropdown>

                                {/* Sell Product Quick Action (for Sellers/Admins) */}
                                {(isSeller || isAdmin) && (
                                    <Nav.Link as={NavLink} to="/seller/add-product" className="btn btn-warning text-dark fw-bold px-3 py-1 me-1 shadow-sm d-flex align-items-center gap-1">
                                        <FaPlusCircle /> Sell Item
                                    </Nav.Link>
                                )}

                                {/* User Dropdown */}
                                <NavDropdown
                                    title={
                                        <span className="d-inline-flex align-items-center gap-1 text-light fw-semibold">
                                            <FaUserCircle size={20} className="text-info" />
                                            <span className="d-none d-md-inline">{user?.fullName?.split(' ')[0] || 'User'}</span>
                                            <Badge bg={isAdmin ? 'danger' : isSeller ? 'success' : 'primary'} className="ms-1 small">
                                                {user?.role || 'Buyer'}
                                            </Badge>
                                        </span>
                                    }
                                    id="user-profile-dropdown"
                                    align="end"
                                >
                                    <div className="px-3 py-2 border-bottom bg-light">
                                        <div className="fw-bold text-dark">{user?.fullName}</div>
                                        <div className="small text-muted">{user?.email}</div>
                                    </div>

                                    {isBuyer && (
                                        <NavDropdown.Item onClick={() => navigate('/buyer/dashboard')}>
                                            <FaShoppingBag className="me-2 text-primary" /> Buyer Dashboard
                                        </NavDropdown.Item>
                                    )}

                                    {(isSeller || isAdmin) && (
                                        <NavDropdown.Item onClick={() => navigate('/seller/dashboard')}>
                                            <FaStore className="me-2 text-success" /> Seller Dashboard
                                        </NavDropdown.Item>
                                    )}

                                    {isAdmin && (
                                        <>
                                            <NavDropdown.Divider />
                                            <NavDropdown.Item onClick={() => navigate('/admin/dashboard')}>
                                                <FaChartLine className="me-2 text-warning" /> Admin Dashboard
                                            </NavDropdown.Item>
                                            <NavDropdown.Item onClick={() => navigate('/admin/verifications')}>
                                                <FaShieldAlt className="me-2 text-info" /> Verifications
                                            </NavDropdown.Item>
                                            <NavDropdown.Item onClick={() => navigate('/admin/reports')}>
                                                <FaFlag className="me-2 text-danger" /> Moderation Reports
                                            </NavDropdown.Item>
                                        </>
                                    )}

                                    <NavDropdown.Divider />
                                    <NavDropdown.Item onClick={() => navigate('/profile')}>
                                        <FaUserCheck className="me-2 text-secondary" /> User Profile
                                    </NavDropdown.Item>
                                    <NavDropdown.Item onClick={() => navigate('/seller/verify')}>
                                        <FaShieldAlt className="me-2 text-success" /> Seller Verification
                                    </NavDropdown.Item>
                                    <NavDropdown.Divider />
                                    <NavDropdown.Item onClick={handleLogout} className="text-danger fw-semibold">
                                        <FaSignOutAlt className="me-2" /> Logout
                                    </NavDropdown.Item>
                                </NavDropdown>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={NavLink} to="/login" className="px-3">Login</Nav.Link>
                                <Nav.Link as={NavLink} to="/register" className="btn btn-primary text-white px-3 py-1 fw-bold shadow-sm">
                                    Sign Up
                                </Nav.Link>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Navigation;
