const express = require('express');
const router = express.Router();
const {
    submitVerification,
    getVerificationStatus,
    getVerificationById,
    approveVerification,
    rejectVerification
} = require('../controllers/verificationController');

router.post('/', submitVerification);
router.get('/', getVerificationStatus);
router.get('/:id', getVerificationById);
router.put('/approve/:id', approveVerification);
router.put('/reject/:id', rejectVerification);

module.exports = router;
