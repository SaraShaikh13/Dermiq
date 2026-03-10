const express = require('express');
const { getProductReviews, createReview, deleteReview, getAllReviews } = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();
router.get('/all', protect, admin, getAllReviews);
router.get('/:id', getProductReviews);
router.post('/:id', protect, createReview);
router.delete('/:id/:reviewId', protect, admin, deleteReview);
module.exports = router;
