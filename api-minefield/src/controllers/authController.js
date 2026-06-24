const bcrypt = require('bcrypt');
const db = require('../config/database');
const authService = require('../services/authService');

const register = async (req, res) => {
    try {
        
        const { name, email, birthDate, password, confirmPassword } = req.body;

        if (!name || !email || !birthDate || !password || !confirmPassword) {
            return res.status(400).json({ error: "All fields are required." });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match." });
        }

        const passwordValidation = authService.validatePassword(password);
        if (!passwordValidation.valid) {
            return res.status(400).json({ error: passwordValidation.message });
        }

        const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(409).json({ error: "Email is already registered." });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newUser = await db.query(
            'INSERT INTO users (name, email, birth_date, password) VALUES ($1, $2, $3, $4) RETURNING id, name, email, birth_date, balance',
            [name, email, birthDate, hashedPassword]
        );

        return res.status(201).json({
            message: "User registered successfully.",
            user: newUser.rows[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (userResult.rows.length === 0) {
            return res.status(401).json({ error: "Invalid credentials." });
        }

        const user = userResult.rows[0];

        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid credentials." });
        }

        return res.status(200).json({
            name: user.name,
            email: user.email,
            birthDate: user.birth_date
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

const changePassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { currentPassword, newPassword, confirmNewPassword } = req.body;

        const userResult = await db.query('SELECT password FROM users WHERE id = $1', [id]);
        if (userResult.rows.length === 0) return res.status(404).json({ error: "User not found." });

        const isMatch = await bcrypt.compare(currentPassword, userResult.rows[0].password);
        if (!isMatch) return res.status(401).json({ error: "Incorrect current password." });

        if (newPassword !== confirmNewPassword) return res.status(400).json({ error: "Passwords do not match." });
        
        const passwordValidation = authService.validatePassword(newPassword);
        if (!passwordValidation.valid) return res.status(400).json({ error: passwordValidation.message });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, id]);

        return res.status(200).json({ message: "Password updated successfully." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

module.exports = {
    register,
    login,
    changePassword
};