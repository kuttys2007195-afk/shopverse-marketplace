import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import FormInput from '../components/FormInput';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const from = location.state?.from?.pathname;

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });

    const [errors, setErrors] = useState({});
    const [validated, setValidated] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [loginStatus, setLoginStatus] = useState(null);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email address is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (!!errors[name]) {
            setErrors({ ...errors, [name]: null });
        }
        if (loginStatus) setLoginStatus(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const isValid = validateForm();
        setValidated(true);

        if (isValid) {
            try {
                setSubmitting(true);
                setLoginStatus(null);

                const result = await login(formData.email, formData.password);

                if (result.success) {
                    setLoginStatus({ type: 'success', message: 'Logged in successfully! Redirecting...' });
                    setTimeout(() => {
                        if (from) {
                            navigate(from, { replace: true });
                        } else {
                            const userRole = result.user?.role;
                            if (userRole === 'Admin') navigate('/admin/dashboard', { replace: true });
                            else if (userRole === 'Seller') navigate('/seller/dashboard', { replace: true });
                            else navigate('/products', { replace: true });
                        }
                    }, 800);
                } else {
                    setLoginStatus({ type: 'danger', message: result.message || 'Invalid credentials' });
                }
            } catch (err) {
                console.error('Login error:', err);
                setLoginStatus({ type: 'danger', message: 'An unexpected error occurred during login.' });
            } finally {
                setSubmitting(false);
            }
        } else {
            setLoginStatus({ type: 'danger', message: 'Please correct the errors before submitting.' });
        }
    };

    return (
        <div className="bg-light min-vh-100 d-flex align-items-center py-5">
            <Container>
                <Row className="justify-content-center">
                    <Col md={8} lg={6} xl={5}>
                        <Card className="shadow border-0 rounded-4">
                            <Card.Body className="p-5">
                                <div className="text-center mb-4">
                                    <h2 className="fw-bold mb-2">Welcome Back</h2>
                                    <p className="text-muted">Sign in to your ShopVerse account</p>
                                </div>

                                {loginStatus && (
                                    <Alert variant={loginStatus.type} dismissible onClose={() => setLoginStatus(null)}>
                                        {loginStatus.message}
                                    </Alert>
                                )}

                                <Form noValidate validated={validated} onSubmit={handleSubmit}>
                                    <FormInput
                                        label="Email Address"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        icon={<FaEnvelope />}
                                        isInvalid={!!errors.email}
                                        error={errors.email}
                                    />

                                    <FormInput
                                        label="Password"
                                        type="password"
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        icon={<FaLock />}
                                        isInvalid={!!errors.password}
                                        error={errors.password}
                                    />

                                    <Form.Group className="mb-4" controlId="loginRemember">
                                        <Form.Check
                                            type="checkbox"
                                            name="rememberMe"
                                            label="Remember me"
                                            checked={formData.rememberMe}
                                            onChange={handleChange}
                                        />
                                    </Form.Group>

                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={submitting}
                                        className="w-100 py-3 mb-4 d-flex align-items-center justify-content-center gap-2 rounded-3 fw-bold shadow-sm"
                                    >
                                        {submitting ? <Spinner animation="border" size="sm" /> : <FaSignInAlt />} Sign In
                                    </Button>

                                    <div className="text-center text-muted">
                                        Don't have an account? <Link to="/register" className="text-decoration-none fw-semibold">Create one</Link>
                                    </div>
                                </Form>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Login;
