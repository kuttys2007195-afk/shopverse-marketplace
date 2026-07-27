const { Verification, User, Notification } = require('../models');

// @desc    Submit / Update Seller Verification Request
// @route   POST /api/verification
// @access  Protected / Seller
exports.submitVerification = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            userId = seller ? seller.id : 1;
        }

        const {
            aadhaarImage,
            panImage,
            drivingLicenseImage,
            gstNumber,
            businessName,
            businessAddress,
            accountHolder,
            bankName,
            accountNumber,
            ifscCode
        } = req.body;

        let verification = await Verification.findOne({ where: { userId } });

        const payload = {
            userId: parseInt(userId, 10),
            aadhaarImage: aadhaarImage || (verification ? verification.aadhaarImage : null),
            panImage: panImage || (verification ? verification.panImage : null),
            drivingLicenseImage: drivingLicenseImage || (verification ? verification.drivingLicenseImage : null),
            gstNumber: gstNumber ? gstNumber.trim() : null,
            businessName: businessName ? businessName.trim() : null,
            businessAddress: businessAddress ? businessAddress.trim() : null,
            accountHolder: accountHolder ? accountHolder.trim() : null,
            bankName: bankName ? bankName.trim() : null,
            accountNumber: accountNumber ? accountNumber.trim() : null,
            ifscCode: ifscCode ? ifscCode.trim() : null,
            status: 'Pending',
            adminRemarks: null,
            submittedAt: new Date()
        };

        if (verification) {
            await verification.update(payload);
        } else {
            verification = await Verification.create(payload);
        }

        // Trigger Notification
        await Notification.create({
            userId,
            title: 'Verification Request Submitted',
            message: 'Your document verification request has been submitted successfully and is pending admin review.',
            type: 'SellerVerified',
            isRead: false
        });

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_notification', {
                userId,
                title: 'Verification Submitted'
            });
        }

        res.status(201).json({
            success: true,
            message: 'Verification documents submitted successfully! Admin will review your application.',
            data: verification
        });
    } catch (error) {
        console.error('Error submitting verification:', error);
        res.status(500).json({
            success: false,
            message: 'Server error submitting verification',
            error: error.message
        });
    }
};

// @desc    Get Verification Status for Current Seller or List All for Admin
// @route   GET /api/verification
// @access  Protected
exports.getVerificationStatus = async (req, res) => {
    try {
        let userId = req.user?.id;
        let role = req.user?.role || 'Seller';

        if (!userId) {
            const defaultUser = await User.findOne({ where: { role: 'Seller' } });
            userId = defaultUser ? defaultUser.id : 1;
        }

        if (role === 'Admin' || req.query.admin === 'true') {
            // Admin fetches all seller verification applications
            const allVerifications = await Verification.findAll({
                order: [['updatedAt', 'DESC']],
                include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phoneNumber', 'profilePicture', 'isVerified'] }]
            });

            return res.status(200).json({
                success: true,
                count: allVerifications.length,
                data: allVerifications
            });
        }

        // Seller fetches own verification record
        let verification = await Verification.findOne({
            where: { userId },
            include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phoneNumber', 'isVerified'] }]
        });

        if (!verification) {
            return res.status(200).json({
                success: true,
                data: {
                    userId,
                    status: 'Not Verified',
                    aadhaarImage: null,
                    panImage: null
                }
            });
        }

        res.status(200).json({
            success: true,
            data: verification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching verification status',
            error: error.message
        });
    }
};

// @desc    Get single verification application by ID
// @route   GET /api/verification/:id
// @access  Protected Admin
exports.getVerificationById = async (req, res) => {
    try {
        const verification = await Verification.findByPk(req.params.id, {
            include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phoneNumber', 'isVerified'] }]
        });

        if (!verification) {
            return res.status(404).json({
                success: false,
                message: `Verification record not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: verification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching verification record',
            error: error.message
        });
    }
};

// @desc    Admin Approve Verification Request
// @route   PUT /api/verification/approve/:id
// @access  Protected Admin
exports.approveVerification = async (req, res) => {
    try {
        const verification = await Verification.findByPk(req.params.id);

        if (!verification) {
            return res.status(404).json({
                success: false,
                message: `Verification record not found with id ${req.params.id}`
            });
        }

        verification.status = 'Verified';
        verification.verifiedAt = new Date();
        verification.adminRemarks = req.body.adminRemarks || 'Approved by Admin';
        await verification.save();

        // Update User isVerified field to true
        await User.update({ isVerified: true }, { where: { id: verification.userId } });

        // Trigger Notification
        await Notification.create({
            userId: verification.userId,
            title: 'Seller Verification Approved! 🎉',
            message: 'Congratulations! Your seller verification application has been approved. Your green Verified Seller badge is now active!',
            type: 'SellerVerified',
            isRead: false
        });

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_notification', {
                userId: verification.userId,
                title: 'Verification Approved'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Seller verification approved successfully! Green Verified Seller badge unlocked.',
            data: verification
        });
    } catch (error) {
        console.error('Error approving verification:', error);
        res.status(500).json({
            success: false,
            message: 'Server error approving verification',
            error: error.message
        });
    }
};

// @desc    Admin Reject Verification Request
// @route   PUT /api/verification/reject/:id
// @access  Protected Admin
exports.rejectVerification = async (req, res) => {
    try {
        const verification = await Verification.findByPk(req.params.id);

        if (!verification) {
            return res.status(404).json({
                success: false,
                message: `Verification record not found with id ${req.params.id}`
            });
        }

        const { adminRemarks } = req.body;

        verification.status = 'Rejected';
        verification.adminRemarks = adminRemarks ? adminRemarks.trim() : 'Document images unclear or incomplete.';
        await verification.save();

        // Ensure User.isVerified is false
        await User.update({ isVerified: false }, { where: { id: verification.userId } });

        // Trigger Notification
        await Notification.create({
            userId: verification.userId,
            title: 'Verification Request Update',
            message: `Your seller verification was rejected: ${verification.adminRemarks}. Please resubmit clear documents.`,
            type: 'SellerVerified',
            isRead: false
        });

        res.status(200).json({
            success: true,
            message: 'Verification request rejected.',
            data: verification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error rejecting verification',
            error: error.message
        });
    }
};
