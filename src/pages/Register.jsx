import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaUserPlus, FaPhone, FaStore } from 'react-icons/fa';
import FormInput from '../components/FormInput';
import { useAuth } from '../hooks/useAuth';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        role: 'Buyer',
        password: '',
        confirmPassword: '',
        agreeTerms: false
    });

    const [errors, setErrors] = useState({});
    const [validated, setValidated] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [registerStatus, setRegisterStatus] = useState(null);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email address is invalid';
        }

        if (!formData.phone) {
            newErrors.phone = 'Phone Number is required';
        } else if (formData.phone.length < 10) {
            newErrors.phone = 'Phone Number should be at least 10 digits';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters long';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (!formData.agreeTerms) {
            newErrors.agreeTerms = 'You must agree to the terms and conditions';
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
        if (registerStatus) setRegisterStatus(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const isValid = validateForm();
        setValidated(true);

        if (isValid) {
            try {
                setSubmitting(true);
                setRegisterStatus(null);

                const payload = {
                    fullName: formData.fullName.trim(),
                    email: formData.email.trim(),
                    phoneNumber: formData.phone.trim(),
                    password: formData.password,
                    role: formData.role
                };

                const result = await register(payload);

                if (result.success) {
                    setRegisterStatus({ type: 'success', message: 'Registration successful! Redirecting...' });
                    setTimeout(() => {
                        if (formData.role === 'Seller') navigate('/seller/dashboard');
                        else navigate('/products');
                    }, 1000);
                } else {
                    setRegisterStatus({ type: 'danger', message: result.message || 'Registration failed' });
                }
            } catch (err) {
                console.error('Registration error:', err);
                setRegisterStatus({ type: 'danger', message: 'An unexpected error occurred during registration.' });
            } finally {
                setSubmitting(false);
            }
        } else {
            setRegisterStatus({ type: 'danger', message: 'Please correct the errors below.' });
        }
    };

    return (
        <div className="bg-light min-vh-100 d-flex align-items-center py-5">
            <Container>
                <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                        <Card className="shadow border-0 rounded-4">
                            <Card.Body className="p-5">
                                <div className="text-center mb-4">
                                    <h2 className="fw-bold mb-2">Create an Account</h2>
                                    <p className="text-muted">Join ShopVerse and start buying or selling today</p>
                                </div>

                                {registerStatus && (
                                    <Alert variant={registerStatus.type} dismissible onClose={() => setRegisterStatus(null)}>
                                        {registerStatus.message}
                                    </Alert>
                                )}

                                <Form noValidate validated={validated} onSubmit={handleSubmit}>
                                    <FormInput
                                        label="Full Name"
                                        type="text"
                                        name="fullName"
                                        placeholder="Enter your full name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        icon={<FaUser />}
                                        isInvalid={!!errors.fullName}
                                        error={errors.fullName}
                                    />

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
                                        label="Phone Number"
                                        type="tel"
                                        name="phone"
                                        placeholder="Enter your phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        icon={<FaPhone />}
                                        isInvalid={!!errors.phone}
                                        error={errors.phone}
                                    />

                                    <Form.Group className="mb-3" controlId="userRole">
                                        <Form.Label className="fw-semibold">Register As</Form.Label>
                                        <div className="d-flex gap-3">
                                            <Form.Check
                                                type="radio"
                                                id="roleBuyer"
                                                name="role"
                                                value="Buyer"
                                                label="Buyer (Shop & Make Offers)"
                                                checked={formData.role === 'Buyer'}
                                                onChange={handleChange}
                                                className="fw-semibold text-primary"
                                            />
                                            <Form.Check
                                                type="radio"
                                                id="roleSeller"
                                                name="role"
                                                value="Seller"
                                                label="Seller (List Products)"
                                                checked={formData.role === 'Seller'}
                                                onChange={handleChange}
                                                className="fw-semibold text-success"
                                            />
                                        </div>
                                    </Form.Group>

                                    <Row>
                                        <Col md={6}>
                                            <FormInput
                                                label="Password"
                                                type="password"
                                                name="password"
                                                placeholder="Password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                icon={<FaLock />}
                                                isInvalid={!!errors.password}
                                                error={errors.password}
                                            />
                                        </Col>
                                        <Col md={6}>
                                            <FormInput
                                                label="Confirm Password"
                                                type="password"
                                                name="confirmPassword"
                                                placeholder="Repeat Password"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                icon={<FaLock />}
                                                isInvalid={!!errors.confirmPassword}
                                                error={errors.confirmPassword}
                                            />
                                        </Col>
                                    </Row>

                                    <Form.Group className="mb-4" controlId="regTerms">
                                        <Form.Check
                                            type="checkbox"
                                            name="agreeTerms"
                                            label={<span>I agree to ShopVerse terms and conditions</span>}
                                            checked={formData.agreeTerms}
                                            onChange={handleChange}
                                            isInvalid={!!errors.agreeTerms}
                                        />
                                        <Form.Control.Feedback type="invalid" className={errors.agreeTerms ? 'd-block' : 'd-none'}>
                                            {errors.agreeTerms}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={submitting}
                                        className="w-100 py-3 mb-4 d-flex align-items-center justify-content-center gap-2 rounded-3 fw-bold shadow-sm"
                                    >
                                        {submitting ? <Spinner animation="border" size="sm" /> : <FaUserPlus />} Create Account
                                    </Button>

                                    <div className="text-center text-muted">
                                        Already have an account? <Link to="/login" className="text-decoration-none fw-semibold">Sign In</Link>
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

export default Register;
