import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Badge,
    Form,
    ProgressBar,
    Spinner,
    Alert,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaShieldAlt,
    FaCheckCircle,
    FaExclamationTriangle,
    FaClock,
    FaFileUpload,
    FaTimes,
    FaIdCard,
    FaBuilding,
    FaUniversity,
    FaUserCheck,
    FaSearchPlus,
    FaChartLine,
    FaTimesCircle,
    FaArrowLeft
} from 'react-icons/fa';
import { submitVerificationApi, fetchVerificationApi } from '../api/verificationApi';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const SellerVerification = () => {
    const navigate = useNavigate();

    // Data & Loading States
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [verificationData, setVerificationData] = useState(null);

    // Form Field States
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');

    // Document Upload Base64 States
    const [aadhaarImg, setAadhaarImg] = useState('');
    const [aadhaarName, setAadhaarName] = useState('');

    const [panImg, setPanImg] = useState('');
    const [panName, setPanName] = useState('');

    const [licenseImg, setLicenseImg] = useState('');
    const [licenseName, setLicenseName] = useState('');

    // Business Details
    const [gstNumber, setGstNumber] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [businessAddress, setBusinessAddress] = useState('');

    // Bank Details
    const [accountHolder, setAccountHolder] = useState('');
    const [bankName, setBankName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [ifscCode, setIfscCode] = useState('');

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Load Seller Verification Record
    const loadVerificationStatus = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await fetchVerificationApi();
            if (res.success && res.data) {
                const data = res.data;
                setVerificationData(data);

                if (data.user) {
                    setFullName(data.user.fullName || '');
                    setEmail(data.user.email || '');
                    setPhone(data.user.phoneNumber || '');
                }

                if (data.gstNumber) setGstNumber(data.gstNumber);
                if (data.businessName) setBusinessName(data.businessName);
                if (data.businessAddress) setBusinessAddress(data.businessAddress);
                if (data.accountHolder) setAccountHolder(data.accountHolder);
                if (data.bankName) setBankName(data.bankName);
                if (data.accountNumber) setAccountNumber(data.accountNumber);
                if (data.ifscCode) setIfscCode(data.ifscCode);

                if (data.aadhaarImage) {
                    setAadhaarImg(data.aadhaarImage);
                    setAadhaarName('Aadhaar_Document_Uploaded.png');
                }
                if (data.panImage) {
                    setPanImg(data.panImage);
                    setPanName('PAN_Document_Uploaded.png');
                }
                if (data.drivingLicenseImage) {
                    setLicenseImg(data.drivingLicenseImage);
                    setLicenseName('License_Document_Uploaded.png');
                }
            }
        } catch (err) {
            console.error('Fetch verification error:', err);
            setError('Failed to load verification status.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVerificationStatus();
    }, []);

    // File Upload Handler with 5MB Validation
    const handleFileUpload = (e, setterImg, setterName, label) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            alert(`File size for ${label} exceeds maximum allowed limit of 5 MB.`);
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setterImg(reader.result);
            setterName(file.name);
            triggerToast(`${label} document attached.`);
        };
        reader.readAsDataURL(file);
    };

    // Form Submission Handler
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!aadhaarImg && !panImg) {
            setError('Please upload at least one identity document (Aadhaar Card or PAN Card).');
            return;
        }

        try {
            setIsSubmitting(true);
            const payload = {
                aadhaarImage: aadhaarImg,
                panImage: panImg,
                drivingLicenseImage: licenseImg,
                gstNumber,
                businessName,
                businessAddress,
                accountHolder,
                bankName,
                accountNumber,
                ifscCode
            };

            const res = await submitVerificationApi(payload);
            if (res.success) {
                triggerToast('Verification documents submitted successfully! Status: Pending.');
                loadVerificationStatus();
            } else {
                setError(res.message || 'Failed to submit verification.');
            }
        } catch (err) {
            console.error('Submit verification error:', err);
            setError(err.response?.data?.message || 'Error submitting verification documents.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const currentStatus = verificationData?.status || 'Not Verified';

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Verified':
                return (
                    <Badge bg="success" className="px-3 py-2 fs-6 rounded-pill d-inline-flex align-items-center gap-1 shadow-sm">
                        <FaCheckCircle /> Verified Merchant
                    </Badge>
                );
            case 'Pending':
                return (
                    <Badge bg="warning" className="text-dark px-3 py-2 fs-6 rounded-pill d-inline-flex align-items-center gap-1 shadow-sm">
                        <FaClock /> Pending Admin Review
                    </Badge>
                );
            case 'Rejected':
                return (
                    <Badge bg="danger" className="px-3 py-2 fs-6 rounded-pill d-inline-flex align-items-center gap-1 shadow-sm">
                        <FaTimesCircle /> Verification Rejected
                    </Badge>
                );
            default:
                return (
                    <Badge bg="secondary" className="px-3 py-2 fs-6 rounded-pill d-inline-flex align-items-center gap-1 shadow-sm">
                        <FaExclamationTriangle /> Not Verified
                    </Badge>
                );
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" style={{ width: '3.5rem', height: '3.5rem' }} />
                <h5 className="mt-3 text-muted fw-semibold">Loading verification details...</h5>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            {/* Header Navigation */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <Button variant="link" className="text-decoration-none text-secondary p-0 fw-semibold" onClick={() => navigate(-1)}>
                    <FaArrowLeft className="me-2" /> Back to Dashboard
                </Button>
                <div className="text-muted small">Seller Portal / Verification & Trust</div>
            </div>

            {/* Page Banner Header */}
            <div className="mb-4">
                <h1 className="fw-bold fs-2 text-dark mb-1 d-flex align-items-center gap-2">
                    <FaShieldAlt className="text-primary" /> Seller Verification & Trust Badge
                </h1>
                <p className="text-muted">Upload official documents to gain buyer trust and unlock the green Verified Seller badge.</p>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="danger" dismissible className="shadow-sm mb-4">
                    <FaExclamationTriangle className="me-2 fs-5" /> {error}
                </Alert>
            )}

            {/* Admin Remarks Alert (If Rejected) */}
            {currentStatus === 'Rejected' && verificationData?.adminRemarks && (
                <Alert variant="warning" className="shadow-sm mb-4 border-warning">
                    <h6 className="fw-bold text-dark mb-1"><FaExclamationTriangle className="text-warning me-2" /> Admin Rejection Remarks:</h6>
                    <p className="mb-0 text-secondary">{verificationData.adminRemarks}</p>
                </Alert>
            )}

            <Row className="g-4 mb-4">
                {/* Left Column: Verification Status & Benefits Cards */}
                <Col lg={4}>
                    {/* Status Card */}
                    <Card className="border-0 shadow-sm rounded-4 p-4 mb-4 bg-white text-center">
                        <div className="py-3">
                            <div className="display-4 mb-3">
                                {currentStatus === 'Verified' ? (
                                    <FaCheckCircle className="text-success" />
                                ) : currentStatus === 'Pending' ? (
                                    <FaClock className="text-warning" />
                                ) : currentStatus === 'Rejected' ? (
                                    <FaTimesCircle className="text-danger" />
                                ) : (
                                    <FaShieldAlt className="text-secondary opacity-75" />
                                )}
                            </div>
                            <h5 className="fw-bold mb-2">Current Verification Status</h5>
                            <div className="mb-3">{getStatusBadge(currentStatus)}</div>
                            <p className="text-muted small mb-0">
                                {currentStatus === 'Verified'
                                    ? `Verified on ${new Date(verificationData?.verifiedAt || Date.now()).toLocaleDateString()}`
                                    : currentStatus === 'Pending'
                                    ? 'Your documents have been submitted and are currently under admin review.'
                                    : 'Submit identity and business documents to unlock verified merchant benefits.'}
                            </p>
                        </div>
                        <ProgressBar
                            now={currentStatus === 'Verified' ? 100 : currentStatus === 'Pending' ? 65 : 20}
                            variant={currentStatus === 'Verified' ? 'success' : currentStatus === 'Pending' ? 'warning' : 'primary'}
                            className="rounded-pill"
                            style={{ height: '8px' }}
                        />
                    </Card>

                    {/* Verification Benefits Card */}
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-white">
                        <h5 className="fw-bold mb-3 text-dark border-bottom pb-2">Verified Merchant Benefits</h5>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-3 small">
                            <li className="d-flex align-items-start gap-2">
                                <FaCheckCircle className="text-success mt-1 fs-5" />
                                <div>
                                    <strong className="d-block text-dark">Green Trust Badge</strong>
                                    <span className="text-muted">Displays on your product cards, detail pages, and chat.</span>
                                </div>
                            </li>
                            <li className="d-flex align-items-start gap-2">
                                <FaUserCheck className="text-primary mt-1 fs-5" />
                                <div>
                                    <strong className="d-block text-dark">Higher Buyer Confidence</strong>
                                    <span className="text-muted">Buyers choose verified sellers over unverified listings.</span>
                                </div>
                            </li>
                            <li className="d-flex align-items-start gap-2">
                                <FaSearchPlus className="text-info mt-1 fs-5" />
                                <div>
                                    <strong className="d-block text-dark">Better Search Visibility</strong>
                                    <span className="text-muted">Verified products rank higher in search results.</span>
                                </div>
                            </li>
                            <li className="d-flex align-items-start gap-2">
                                <FaChartLine className="text-warning mt-1 fs-5" />
                                <div>
                                    <strong className="d-block text-dark">Increased Sales Potential</strong>
                                    <span className="text-muted">Sellers with badges experience up to 3x more conversions.</span>
                                </div>
                            </li>
                        </ul>
                    </Card>
                </Col>

                {/* Right Column: Verification Form */}
                <Col lg={8}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-white">
                        <Form onSubmit={handleSubmit}>
                            {/* Section 1: Personal Information */}
                            <div className="mb-4">
                                <h5 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                                    <FaUserCheck className="text-primary" /> 1. Personal Information
                                </h5>
                                <Row className="g-3">
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Full Name</Form.Label>
                                            <Form.Control type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" required className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Phone Number</Form.Label>
                                            <Form.Control type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 Phone" required className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Email Address</Form.Label>
                                            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@domain.com" required className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                </Row>
                            </div>

                            {/* Section 2: Identity Verification Documents */}
                            <div className="mb-4">
                                <h5 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                                    <FaIdCard className="text-primary" /> 2. Identity Verification Documents (Upload JPG, PNG, PDF &lt; 5MB)
                                </h5>
                                <Row className="g-3">
                                    {/* Aadhaar Upload */}
                                    <Col md={6}>
                                        <Card className="p-3 border rounded-3 bg-light text-center">
                                            <Form.Label className="fw-semibold small text-start w-100 mb-2">Aadhaar Card Upload (Front/Back)</Form.Label>
                                            {aadhaarImg ? (
                                                <div className="position-relative">
                                                    <img src={aadhaarImg} alt="Aadhaar Preview" className="img-fluid rounded-3 border mb-2" style={{ maxHeight: '120px' }} />
                                                    <Button variant="danger" size="sm" className="position-absolute top-0 end-0 m-1 rounded-circle p-1" onClick={() => { setAadhaarImg(''); setAadhaarName(''); }}>
                                                        <FaTimes />
                                                    </Button>
                                                    <small className="text-success fw-bold d-block text-truncate">{aadhaarName}</small>
                                                </div>
                                            ) : (
                                                <div className="py-3 border-dashed rounded-3 cursor-pointer" onClick={() => document.getElementById('aadhaar-file').click()}>
                                                    <FaFileUpload className="text-primary fs-3 mb-1" />
                                                    <small className="d-block text-muted">Click to select Aadhaar Document</small>
                                                    <input id="aadhaar-file" type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, setAadhaarImg, setAadhaarName, 'Aadhaar')} style={{ display: 'none' }} />
                                                </div>
                                            )}
                                        </Card>
                                    </Col>

                                    {/* PAN Upload */}
                                    <Col md={6}>
                                        <Card className="p-3 border rounded-3 bg-light text-center">
                                            <Form.Label className="fw-semibold small text-start w-100 mb-2">PAN Card Upload</Form.Label>
                                            {panImg ? (
                                                <div className="position-relative">
                                                    <img src={panImg} alt="PAN Preview" className="img-fluid rounded-3 border mb-2" style={{ maxHeight: '120px' }} />
                                                    <Button variant="danger" size="sm" className="position-absolute top-0 end-0 m-1 rounded-circle p-1" onClick={() => { setPanImg(''); setPanName(''); }}>
                                                        <FaTimes />
                                                    </Button>
                                                    <small className="text-success fw-bold d-block text-truncate">{panName}</small>
                                                </div>
                                            ) : (
                                                <div className="py-3 border-dashed rounded-3 cursor-pointer" onClick={() => document.getElementById('pan-file').click()}>
                                                    <FaFileUpload className="text-primary fs-3 mb-1" />
                                                    <small className="d-block text-muted">Click to select PAN Document</small>
                                                    <input id="pan-file" type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, setPanImg, setPanName, 'PAN')} style={{ display: 'none' }} />
                                                </div>
                                            )}
                                        </Card>
                                    </Col>
                                </Row>
                            </div>

                            {/* Section 3: Business Verification (Optional) */}
                            <div className="mb-4">
                                <h5 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                                    <FaBuilding className="text-primary" /> 3. Business Verification (Optional)
                                </h5>
                                <Row className="g-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">GST Number</Form.Label>
                                            <Form.Control type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="e.g. 27AAAAA0000A1Z5" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Business Name</Form.Label>
                                            <Form.Control type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Company / Business Name" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={12}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Registered Business Address</Form.Label>
                                            <Form.Control as="textarea" rows={2} value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} placeholder="Office / Shop Address" className="shadow-none" />
                                        </Form.Group>
                                    </Col>
                                </Row>
                            </div>

                            {/* Section 4: Bank Account Details (Optional) */}
                            <div className="mb-4">
                                <h5 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                                    <FaUniversity className="text-primary" /> 4. Bank Account Details (Optional for Payouts)
                                </h5>
                                <Row className="g-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Account Holder Name</Form.Label>
                                            <Form.Control type="text" value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} placeholder="Account Holder Name" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Bank Name</Form.Label>
                                            <Form.Control type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HDFC Bank, ICICI Bank" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">Account Number</Form.Label>
                                            <Form.Control type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Bank Account Number" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label className="fw-semibold small">IFSC Code</Form.Label>
                                            <Form.Control type="text" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} placeholder="e.g. HDFC0001234" className="py-2 shadow-none" />
                                        </Form.Group>
                                    </Col>
                                </Row>
                            </div>

                            {/* Action Buttons */}
                            <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                                <Button variant="secondary" onClick={() => navigate(-1)} className="fw-semibold px-4">
                                    Cancel
                                </Button>
                                <Button variant="primary" type="submit" disabled={isSubmitting} className="fw-bold px-4 py-2">
                                    {isSubmitting ? <Spinner animation="border" size="sm" /> : 'Submit Verification'}
                                </Button>
                            </div>
                        </Form>
                    </Card>
                </Col>
            </Row>

            {/* Toast Notification Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={4000} autohide bg="success" className="text-white">
                    <Toast.Header closeButton={false} className="bg-success text-white fw-bold">
                        <FaCheckCircle className="me-2" /> ShopVerse Trust System
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default SellerVerification;
