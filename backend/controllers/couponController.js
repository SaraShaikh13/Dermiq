const Coupon = require('../models/Coupon');

const getCoupons = async (req, res) => {
  try { res.json(await Coupon.find().sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ message: e.message }); }
};

const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (e) { res.status(400).json({ message: e.message }); }
};

const validateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ code: req.body.code.toUpperCase(), active: true });
    if (!coupon) return res.status(404).json({ message: 'Invalid coupon code.' });
    if (coupon.expiresAt && new Date() > coupon.expiresAt) return res.status(400).json({ message: 'This coupon has expired.' });
    if (coupon.usedCount >= coupon.maxUses) return res.status(400).json({ message: 'This coupon has reached its usage limit.' });
    res.json({ discount: coupon.discount, code: coupon.code });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const useCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOneAndUpdate({ code: req.body.code.toUpperCase() }, { $inc: { usedCount: 1 } }, { new: true });
    res.json(coupon);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const deleteCoupon = async (req, res) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ message: 'Coupon deleted' }); }
  catch (e) { res.status(500).json({ message: e.message }); }
};

const toggleCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    coupon.active = !coupon.active;
    await coupon.save();
    res.json(coupon);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getCoupons, createCoupon, validateCoupon, useCoupon, deleteCoupon, toggleCoupon };
