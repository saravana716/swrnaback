const express = require('express');
const router = express.Router();
const {
    getUsers,
    getUserById,
    getUserByUniqueId,
    createUser,
    updateUser,
    deleteUser,
    updateUserStatus,
} = require('../controllers/userController');

router.get('/', getUsers);
router.post('/', createUser);
router.get('/by-unique/:uniqueId', getUserByUniqueId);
router.put('/:id/status', updateUserStatus);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
