const bcrypt = require('bcrypt');
const userRepository = require('../repositories/userRepository');

const validatePassword = (password) => {
    const minLength = /.{8,}/;
    const hasUpperCase = /[A-Z]/;
    const hasNumber = /[0-9]/;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;

    if (!minLength.test(password)) return { valid: false, message: 'Password must be at least 8 characters long.' };
    if (!hasUpperCase.test(password)) return { valid: false, message: 'Password must contain at least one uppercase letter.' };
    if (!hasNumber.test(password)) return { valid: false, message: 'Password must contain at least one number.' };
    if (!hasSpecialChar.test(password)) return { valid: false, message: 'Password must contain at least one special character.' };

    return { valid: true };
};

const registerUser = async ({ nome, email, dataNascimento, senha, confirmacaoSenha }) => {
    if (!nome || !email || !dataNascimento || !senha || !confirmacaoSenha) {
        throw new Error('All fields are required.');
    }

    if (senha !== confirmacaoSenha) {
        throw new Error('Passwords do not match.');
    }

    const passwordValidation = validatePassword(senha);
    if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message);
    }

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
        throw new Error('Email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(senha, 10);
    const newUser = await userRepository.create({ nome, email, dataNascimento, password: hashedPassword });

    return newUser;
};

const loginUser = async ({ email, senha }) => {
    if (!email || !senha) {
        throw new Error('Email and password are required.');
    }

    const user = await userRepository.findByEmail(email);
    if (!user) {
        throw new Error('Invalid credentials.');
    }

    const isMatch = await bcrypt.compare(senha, user.password);
    if (!isMatch) {
        throw new Error('Invalid credentials.');
    }

    return user;
};

const changePassword = async ({ id, senhaAtual, novaSenha, confirmacaoNovaSenha }) => {
    const user = await userRepository.findById(id);
    if (!user) {
        throw new Error('User not found.');
    }

    const isMatch = await bcrypt.compare(senhaAtual, user.password);
    if (!isMatch) {
        throw new Error('Incorrect current password.');
    }

    if (novaSenha !== confirmacaoNovaSenha) {
        throw new Error('Passwords do not match.');
    }

    const passwordValidation = validatePassword(novaSenha);
    if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message);
    }

    const hashedPassword = await bcrypt.hash(novaSenha, 10);
    await userRepository.updatePassword(id, hashedPassword);
};

module.exports = {
    validatePassword,
    registerUser,
    loginUser,
    changePassword
};