const db = require('../config/database');

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query(
            'SELECT id, name, email, balance FROM users WHERE id = $1', 
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const getDashboard = async (req, res) => {
    try {
        const userId = req.query.userId; 
        
        if (!userId) {
            return res.status(400).json({ error: "User ID is required." });
        }

        const result = await db.query(`
            SELECT 
                COUNT(*) AS "totalGames",
                COUNT(*) FILTER (WHERE status = 'WON') AS "wins",
                COUNT(*) FILTER (WHERE status = 'LOST') AS "losses",
                COALESCE(SUM(bet_amount + (diamonds_found * bet_amount * 0.33)) FILTER (WHERE status = 'WON'), 0) AS "amountWon",
                COALESCE(SUM(bet_amount) FILTER (WHERE status = 'LOST'), 0) AS "amountLost"
            FROM games 
            WHERE user_id = $1
        `, [userId]);

        const stats = result.rows[0];

        return res.status(200).json({
            totalGames: parseInt(stats.totalGames) || 0,
            wins: parseInt(stats.wins) || 0,
            losses: parseInt(stats.losses) || 0,
            amountWon: parseFloat(stats.amountWon).toFixed(2),
            amountLost: parseFloat(stats.amountLost).toFixed(2)
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const addBalance = async (req, res) => {
    try {
        const { id } = req.params;
        let { balance } = req.body;

        if (balance === undefined || balance < 0) {
            return res.status(400).json({ error: "Invalid balance. Must be zero or a positive value." });
        }

        balance = parseFloat(balance).toFixed(2);

        const result = await db.query(
            'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING id, name, balance',
            [balance, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({
            message: "Balance updated successfully.",
            user: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({ message: "User and all related games deleted successfully." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, birthDate } = req.body;

        if (!name && !birthDate) {
            return res.status(400).json({ error: "At least one field (name or birthDate) must be provided." });
        }

        let query = 'UPDATE users SET ';
        const values = [];
        let count = 1;

        if (name) {
            query += `name = $${count}, `;
            values.push(name);
            count++;
        }

        if (birthDate) {
            query += `birth_date = $${count}, `;
            values.push(birthDate);
            count++;
        }

        query = query.slice(0, -2);
        
        query += ` WHERE id = $${count} RETURNING id, name, email, birth_date AS "birthDate", balance`;
        values.push(id);

        const result = await db.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({
            message: "Profile updated successfully.",
            user: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

module.exports = {
    getUserById,
    getDashboard,
    addBalance,
    deleteUser,
    updateProfile
};