const express = require('express');

const {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
}
    = require('../controllers/customerController');

const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");

router.use(protect, resolveStore);
router.post('/', createCustomer);
router.get('/', getCustomers);
router.get('/:id', getCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

module.exports = router;
