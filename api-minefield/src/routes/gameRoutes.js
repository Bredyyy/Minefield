const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

router.post('/start', gameController.startGame);
router.post('/:gameId/reveal', gameController.revealPosition);
router.post('/:gameId/cashout', gameController.cashout);

module.exports = router;