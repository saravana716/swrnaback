const Order = require('../models/Order');

const listOrders = async (req, res) => {
    try {
        const { userId, orderType, status, augmontUniqueId } = req.query;
        const q = {};
        if (userId) q.userId = userId;
        if (orderType) q.orderType = orderType;
        if (status) q.status = status;
        if (augmontUniqueId) q.augmontUniqueId = augmontUniqueId;
        const items = await Order.find(q)
            .sort({ createdAt: -1 })
            .populate('userId', 'name email mobile uniqueId');
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const doc = await Order.findById(req.params.id).populate(
            'userId',
            'name email mobile uniqueId',
        );
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createOrder = async (req, res) => {
    try {
        const doc = await Order.create(req.body);
        res.status(201).json(doc);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const updateOrder = async (req, res) => {
    try {
        const doc = await Order.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const deleteOrder = async (req, res) => {
    try {
        const doc = await Order.findByIdAndDelete(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Deleted', id: req.params.id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    listOrders,
    getOrderById,
    createOrder,
    updateOrder,
    deleteOrder,
};
