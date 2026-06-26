const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/dashboard', userController.getDashboard);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.addBalance);
router.delete('/:id', userController.deleteUser);
router.patch('/:id', userController.updateProfile);

module.exports = router;