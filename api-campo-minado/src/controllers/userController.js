const userRepository = require('../repositories/userRepository');

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userRepository.findById(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        return res.status(200).json({
            id: user.id,
            nome: user.name,
            email: user.email,
            saldo: user.balance
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const getDashboard = async (req, res) => {
    try {
        const userId = req.query.userId;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required.' });
        }

        const stats = await userRepository.getDashboardStats(userId);

        return res.status(200).json({
            totalJogos: parseInt(stats.totalGames) || 0,
            vitorias: parseInt(stats.wins) || 0,
            derrotas: parseInt(stats.losses) || 0,
            valorGanho: parseFloat(stats.amountWon).toFixed(2),
            valorPerdido: parseFloat(stats.amountLost).toFixed(2)
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const addBalance = async (req, res) => {
    try {
        const { id } = req.params;
        let { saldo } = req.body;

        if (saldo === undefined || saldo < 0) {
            return res.status(400).json({ error: 'Invalid balance. Must be zero or a positive value.' });
        }

        saldo = parseFloat(saldo).toFixed(2);
        const updatedUser = await userRepository.updateBalance(id, saldo);

        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found.' });
        }

        return res.status(200).json({
            mensagem: 'Balance updated successfully.',
            user: updatedUser
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedUser = await userRepository.deleteById(id);

        if (!deletedUser) {
            return res.status(404).json({ error: 'User not found.' });
        }

        return res.status(200).json({ message: 'User and all related games deleted successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, dataNascimento } = req.body;

        if (!nome && !dataNascimento) {
            return res.status(400).json({ error: 'At least one field (name or birthDate) must be provided.' });
        }

        const updatedUser = await userRepository.updateProfile(id, { name: nome, birthDate: dataNascimento });

        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found.' });
        }

        return res.status(200).json({
            mensagem: 'Profile updated successfully.',
            user: updatedUser
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

module.exports = {
    getUserById,
    getDashboard,
    addBalance,
    deleteUser,
    updateProfile
};