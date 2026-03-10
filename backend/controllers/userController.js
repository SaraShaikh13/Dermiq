const User  = require('../models/User');
const Order = require('../models/Order');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    const withStats = await Promise.all(users.map(async u => {
      const orders = await Order.find({ user: u._id });
      const spent = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalPrice, 0);
      return { ...u.toObject(), orderCount: orders.length, totalSpent: spent };
    }));
    res.json(withStats);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, city, country } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, address, city, country }, { new: true }).select('-password');
    res.json(user);
  } catch (e) { res.status(400).json({ message: e.message }); }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getAllUsers, updateProfile, getProfile };
