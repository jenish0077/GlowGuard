const Sale = require('../models/Sale');
const Product = require('../models/Product');

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
const addSale = async (req, res) => {
  try {
    const { productId, quantity, paymentMethod } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ message: 'No product or quantity specified' });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    const totalPrice = product.price * quantity;

    const sale = new Sale({
      product: productId,
      quantity,
      totalPrice,
      soldBy: req.user.id,
      paymentMethod: paymentMethod || 'cash'
    });

    const createdSale = await sale.save();

    // Deduct stock
    product.stock -= quantity;
    await product.save();

    res.status(201).json(createdSale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
const getSales = async (req, res) => {
  try {
    // Populate the product details and user who sold it
    const sales = await Sale.find({}).populate('product', 'name price brand category').populate('soldBy', 'name');
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addSale,
  getSales,
};
