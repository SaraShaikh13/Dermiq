const Wishlist = require('../models/Wishlist');

const getWishlist = async (req, res) => {
  try {
    const wl = await Wishlist.findOne({ user: req.user._id }).populate('products');
    res.json(wl ? wl.products : []);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const toggleWishlist = async (req, res) => {
  try {
    let wl = await Wishlist.findOne({ user: req.user._id });
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });
    const idx = wl.products.indexOf(req.params.productId);
    if (idx > -1) wl.products.splice(idx, 1);
    else wl.products.push(req.params.productId);
    await wl.save();
    res.json({ wishlisted: idx === -1, count: wl.products.length });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getWishlist, toggleWishlist };
