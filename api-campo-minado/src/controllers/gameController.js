const gameService = require('../services/gameService');
const gameRepository = require('../repositories/gameRepository');
const userRepository = require('../repositories/userRepository');

const normalizeJsonValue = (value, fallback) => {
    if (value === null || value === undefined) return fallback;
    if (typeof value === 'string') {
        return JSON.parse(value);
    }
    return value;
};

const startGame = async (req, res) => {
    try {
        const result = await gameService.startGame(req.body);
        return res.status(201).json(result);
    } catch (error) {
        if (error.message === 'Valid userId and a positive betAmount are required.') {
            return res.status(400).json({ error: error.message });
        }
        if (error.message === 'User already has an active game. Finish it before starting a new one.') {
            return res.status(403).json({ error: error.message });
        }
        if (error.message === 'User not found.') {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === 'Insufficient balance.' || error.message === 'Failed to process bet. Insufficient balance.') {
            return res.status(400).json({ error: error.message });
        }
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const revealPosition = async (req, res) => {
    try {
        const { gameId } = req.params;
        const { linha, coluna } = req.body;

        const game = await gameRepository.findById(gameId);
        if (!game) return res.status(404).json({ error: 'Game not found.' });

        if (game.status !== 'IN_PROGRESS') return res.status(400).json({ error: 'Game is already finished.' });

        let revealed = normalizeJsonValue(game.revealed_positions, []);
        if (revealed.some((p) => p.row === linha && p.column === coluna)) {
            return res.status(400).json({ error: 'Position already revealed. Choose another.' });
        }

        let board = normalizeJsonValue(game.board, []);
        const result = board[linha][coluna];

        if (result === 'BOMB') {
            await gameRepository.markLost(gameId);
            return res.status(200).json({ resultado: 'BOMBA', status: 'PERDIDO' });
        }

        revealed.push({ row: linha, column: coluna });
        const newCount = game.diamonds_found + 1;
        const currentPrize = game.bet_amount * (1 + (newCount * 0.33));

        await gameRepository.updateRevealedState(gameId, revealed, newCount);

        return res.status(200).json({
            resultado: 'DIAMANTE',
            diamantesEncontrados: newCount,
            premioAtual: parseFloat(currentPrize.toFixed(2))
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const cashout = async (req, res) => {
    try {
        const { gameId } = req.params;
        const game = await gameRepository.findById(gameId);
        if (!game) {
            return res.status(404).json({ error: 'Game not found.' });
        }

        if (game.status !== 'IN_PROGRESS') return res.status(400).json({ error: 'Game already finished.' });

        const finalPrize = game.bet_amount * (1 + (game.diamonds_found * 0.33));

        await userRepository.updateBalance(game.user_id, finalPrize);
        await gameRepository.markWon(gameId);

        return res.status(200).json({ mensagem: 'Cashout successful!', premioFinal: finalPrize.toFixed(2) });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

module.exports = {
    startGame,
    revealPosition,
    cashout
};