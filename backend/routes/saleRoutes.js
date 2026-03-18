const express = require('express');
const router = express.Router();
const { addSale, getSales } = require('../controllers/saleController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, addSale).get(protect, getSales);

module.exports = router;
