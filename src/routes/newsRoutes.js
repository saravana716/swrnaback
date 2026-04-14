const express = require('express');
const router = express.Router();
const {
    listNews,
    getNewsById,
    createNews,
    updateNews,
    deleteNews,
} = require('../controllers/newsController');

router.get('/', listNews);
router.get('/:id', getNewsById);
router.post('/', createNews);
router.put('/:id', updateNews);
router.delete('/:id', deleteNews);

module.exports = router;
