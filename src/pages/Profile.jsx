import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FaUser, FaEnvelope, FaPhone, FaCamera, FaSave, FaUserShield } from 'react-icons/fa';
import FormInput from '../components/FormInput';
import api from '../api/axios';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        profilePicture: ''
    });
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/profile');
            if (response.data && response.data.success) {
                const userData = response.data.data;
                setUser(userData);
                setFormData({
                    fullName: userData.fullName || '',
                    email: userData.email || '',
                    phoneNumber: userData.phoneNumber || '',
                    profilePicture: userData.profilePicture || ''
                });
            } else {
                setStatus({ type: 'danger', message: 'Failed to load profile data.' });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            setStatus({ type: 'danger', message: error.response?.data?.message || 'Failed to load profile. Please make sure you are logged in.' });
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.fullName) newErrors.fullName = 'Full Name is required';
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!formData.phoneNumber) {
            newErrors.phoneNumber = 'Phone Number is required';
        } else if (!/^\+?[0-9\s-]+$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Phone Number is invalid';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors({ ...errors, [name]: null });
        }
        if (status) setStatus(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSaving(true);
        setStatus(null);
        try {
            const response = await api.put('/profile', formData);
            if (response.data && response.data.success) {
                setUser(response.data.data);
                setStatus({ type: 'success', message: 'Profile updated successfully!' });
            } else {
                setStatus({ type: 'danger', message: 'Failed to update profile.' });
            }
        } catch (error) {
            setStatus({
                type: 'danger',
                message: error.response?.data?.message || 'Failed to update profile'
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center min-vh-100 d-flex flex-column justify-content-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading profile...</p>
            </Container>
        );
    }

    return (
        <Container className="py-5 min-vh-100">
            <Row className="justify-content-center">
                <Col lg={10} xl={8}>
                    <div className="d-flex align-items-center mb-4">
                        <FaUser className="fs-3 text-primary me-2" />
                        <h2 className="fw-bold mb-0">My Profile</h2>
                    </div>

                    {status && (
                        <Alert variant={status.type} dismissible onClose={() => setStatus(null)}>
                            {status.message}
                        </Alert>
                    )}

                    <Card className="border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <Card.Header className="bg-primary text-white p-4 border-0">
                            <div className="d-flex align-items-center gap-3">
                                <div className="position-relative">
                                    <img
                                        src={user?.profilePicture && user.profilePicture !== 'default-avatar.png' ? user.profilePicture : 'https://via.placeholder.com/100'}
                                        alt="Profile"
                                        className="rounded-circle border border-3 border-white object-fit-cover"
                                        style={{ width: '100px', height: '100px' }}
                                    />
                                </div>
                                <div>
                                    <h4 className="mb-1 fw-bold">{user?.fullName || 'User Name'}</h4>
                                    <p className="mb-0 text-white-50 d-flex align-items-center gap-2">
                                        <FaUserShield /> Role: {user?.role || 'Buyer'}
                                    </p>
                                </div>
                            </div>
                        </Card.Header>

                        <Card.Body className="p-4 p-md-5">
                            <h5 className="fw-bold mb-4 border-bottom pb-2">Edit Profile</h5>
                            <Form onSubmit={handleSubmit} noValidate>
                                <Row>
                                    <Col md={6}>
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
                                    </Col>
                                    <Col md={6}>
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
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6}>
                                        <FormInput
                                            label="Phone Number"
                                            type="text"
                                            name="phoneNumber"
                                            placeholder="Enter your phone number"
                                            value={formData.phoneNumber}
                                            onChange={handleChange}
                                            icon={<FaPhone />}
                                            isInvalid={!!errors.phoneNumber}
                                            error={errors.phoneNumber}
                                        />
                                    </Col>
                                    <Col md={6}>
                                        <FormInput
                                            label="Profile Picture URL"
                                            type="text"
                                            name="profilePicture"
                                            placeholder="Enter profile picture URL (optional)"
                                            value={formData.profilePicture}
                                            onChange={handleChange}
                                            icon={<FaCamera />}
                                            isInvalid={!!errors.profilePicture}
                                            error={errors.profilePicture}
                                        />
                                    </Col>
                                </Row>

                                <div className="d-flex justify-content-end mt-4">
                                    <Button
                                        variant="primary"
                                        type="submit"
                                        className="px-4 py-2 d-flex align-items-center gap-2 rounded-3"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <FaSave /> Save Changes
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Profile;
