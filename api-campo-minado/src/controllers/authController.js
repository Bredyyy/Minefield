const authService = require('../services/authService');

const register = async (req, res) => {
    try {
        const user = await authService.registerUser(req.body);
        return res.status(201).json({
            mensagem: 'User registered successfully.',
            usuario: {
                id: user.id,
                nome: user.name,
                email: user.email,
                dataNascimento: user.birth_date
            }
        });
    } catch (error) {
        if (error.message === 'All fields are required.') {
            return res.status(400).json({ error: error.message });
        }
        if (error.message === 'Passwords do not match.') {
            return res.status(400).json({ error: error.message });
        }
        if (error.message === 'Email is already registered.') {
            return res.status(409).json({ error: error.message });
        }
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const login = async (req, res) => {
    try {
        const user = await authService.loginUser(req.body);
        return res.status(200).json({
            nome: user.name,
            email: user.email,
            dataNascimento: user.birth_date
        });
    } catch (error) {
        if (error.message === 'Email and password are required.') {
            return res.status(400).json({ error: error.message });
        }
        if (error.message === 'Invalid credentials.') {
            return res.status(401).json({ error: error.message });
        }
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

const changePassword = async (req, res) => {
    try {
        const { id, senhaAtual, novaSenha, confirmacaoNovaSenha } = req.body;
        
        if (!id) {
            return res.status(400).json({ error: 'User ID is required.' });
        }
        
        await authService.changePassword({
            id,
            senhaAtual,
            novaSenha,
            confirmacaoNovaSenha
        });
        return res.status(200).json({ mensagem: 'Password updated successfully.' });
    } catch (error) {
        if (error.message === 'User not found.') {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === 'Incorrect current password.') {
            return res.status(401).json({ error: error.message });
        }
        if (error.message === 'Passwords do not match.') {
            return res.status(400).json({ error: error.message });
        }
        console.error(error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

module.exports = {
    register,
    login,
    changePassword
};