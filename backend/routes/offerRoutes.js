const express = require('express');
const router = express.Router();
const {
    createOffer,
    getOffers,
    getOfferById,
    acceptOffer,
    rejectOffer,
    counterOffer,
    cancelOffer
} = require('../controllers/offerController');

router.post('/', createOffer);
router.get('/', getOffers);
router.get('/:id', getOfferById);
router.put('/:id/accept', acceptOffer);
router.put('/:id/reject', rejectOffer);
router.put('/:id/counter', counterOffer);
router.put('/:id/cancel', cancelOffer);

module.exports = router;
