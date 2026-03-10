const Review = require('../models/Review');
const Order  = require('../models/Order');

const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.id }).populate('user','name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const hasPurchased = await Order.findOne({ user: req.user._id, 'items.product': req.params.id, status: 'delivered' });
    if (!hasPurchased) return res.status(403).json({ message: 'You can only review products you have purchased and received.' });
    const existing = await Review.findOne({ product: req.params.id, user: req.user._id });
    if (existing) return res.status(400).json({ message: 'You have already reviewed this product.' });
    const review = await Review.create({ product: req.params.id, user: req.user._id, name: req.user.name, rating, comment });
    res.status(201).json(review);
  } catch (e) { res.status(400).json({ message: e.message }); }
};

const deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.reviewId);
    res.json({ message: 'Review removed' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().populate('user','name email').populate('product','name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getProductReviews, createReview, deleteReview, getAllReviews };
