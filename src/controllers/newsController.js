const News = require('../models/News');

const listNews = async (req, res) => {
    try {
        const { publishedOnly } = req.query;
        const q = {};
        if (publishedOnly === 'true' || publishedOnly === '1') {
            q.isPublished = true;
        }
        const items = await News.find(q).sort({ sortOrder: 1, createdAt: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getNewsById = async (req, res) => {
    try {
        const doc = await News.findById(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createNews = async (req, res) => {
    try {
        const doc = await News.create(req.body);
        res.status(201).json(doc);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const updateNews = async (req, res) => {
    try {
        const doc = await News.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const deleteNews = async (req, res) => {
    try {
        const doc = await News.findByIdAndDelete(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Deleted', id: req.params.id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    listNews,
    getNewsById,
    createNews,
    updateNews,
    deleteNews,
};
