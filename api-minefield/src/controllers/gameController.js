const db = require('../config/database');
const gameService = require('../services/gameService');

const normalizeJsonValue = (value, fallback) => {
    if (value === null || value === undefined) return fallback;
    if (typeof value === 'string') {
        return JSON.parse(value);
    }
    return value;
};

const startGame = async (req, res) => {
    try {
        
        const { userId, betAmount } = req.body;

        if (!userId || betAmount === undefined || betAmount <= 0) {
            return res.status(400).json({ error: "Valid userId and a positive betAmount are required." });
        }

        
        const activeGameResult = await db.query(
            "SELECT id FROM games WHERE user_id = $1 AND status = 'IN_PROGRESS'",
            [userId]
        );

        if (activeGameResult.rows.length > 0) {
            return res.status(403).json({ error: "User already has an active game. Finish it before starting a new one." });
        }

        const userResult = await db.query("SELECT balance FROM users WHERE id = $1", [userId]);
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const currentBalance = parseFloat(userResult.rows[0].balance);
        const bet = parseFloat(betAmount);

        if (currentBalance < bet) {
            return res.status(400).json({ error: "Insufficient balance." });
        }

        const updateBalanceResult = await db.query(
            "UPDATE users SET balance = balance - $1 WHERE id = $2 AND balance >= $1 RETURNING balance",
            [bet, userId]
        );

        if (updateBalanceResult.rows.length === 0) {
            return res.status(400).json({ error: "Failed to process bet. Insufficient balance." });
        }

        const board = gameService.generateBoard();
        const stringifiedBoard = JSON.stringify(board);

        const newGameResult = await db.query(
            "INSERT INTO games (user_id, bet_amount, board, status) VALUES ($1, $2, $3, 'IN_PROGRESS') RETURNING id",
            [userId, bet, stringifiedBoard]
        );

        return res.status(201).json({
            gameId: newGameResult.rows[0].id
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const revealPosition = async (req, res) => {
    try {
        const { gameId } = req.params;
        const { row, column } = req.body;

        const gameResult = await db.query("SELECT * FROM games WHERE id = $1", [gameId]);
        if (gameResult.rows.length === 0) return res.status(404).json({ error: "Game not found." });
        
        let game = gameResult.rows[0];
        if (game.status !== 'IN_PROGRESS') return res.status(400).json({ error: "Game is already finished." });

        let revealed = normalizeJsonValue(game.revealed_positions, []);
        if (revealed.some(p => p.row === row && p.column === column)) {
            return res.status(400).json({ error: "Position already revealed. Choose another." });
        }

        let board = normalizeJsonValue(game.board, []);
        const result = board[row][column]; // 'DIAMOND' ou 'BOMB'

        if (result === 'BOMB') {
            await db.query("UPDATE games SET status = 'LOST' WHERE id = $1", [gameId]);
            return res.status(200).json({ result: "BOMB", status: "LOST" });
        } else {
            revealed.push({ row, column });
            const newCount = game.diamonds_found + 1;
            const currentPrize = game.bet_amount * (1 + (newCount * 0.33));

            await db.query(
                "UPDATE games SET revealed_positions = $1, diamonds_found = $2 WHERE id = $3",
                [JSON.stringify(revealed), newCount, gameId]
            );

            return res.status(200).json({
                result: "DIAMOND",
                diamondsFound: newCount,
                currentPrize: parseFloat(currentPrize.toFixed(2))
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const cashout = async (req, res) => {
    try {
        const { gameId } = req.params;
        const gameResult = await db.query("SELECT * FROM games WHERE id = $1", [gameId]);
        if (gameResult.rows.length === 0) {
            return res.status(404).json({ error: "Game not found." });
        }

        let game = gameResult.rows[0];

        if (game.status !== 'IN_PROGRESS') return res.status(400).json({ error: "Game already finished." });

        const finalPrize = game.bet_amount * (1 + (game.diamonds_found * 0.33));

        // Atualiza saldo do usuário e status do jogo
        await db.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [finalPrize, game.user_id]);
        await db.query("UPDATE games SET status = 'WON' WHERE id = $1", [gameId]);

        return res.status(200).json({ message: "Cashout successful!", finalPrize: finalPrize.toFixed(2) });
    } catch (error) {
        return res.status(500).json({ error: "Internal server error." });
    }
};

module.exports = {
    startGame,
    revealPosition,
    cashout
};