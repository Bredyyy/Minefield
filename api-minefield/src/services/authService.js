const validatePassword = (password) => {
    
    const minLength = /.{8,}/;
    const hasUpperCase = /[A-Z]/;
    const hasNumber = /[0-9]/;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;

    if (!minLength.test(password)) return { valid: false, message: "Password must be at least 8 characters long." };
    if (!hasUpperCase.test(password)) return { valid: false, message: "Password must contain at least one uppercase letter." };
    if (!hasNumber.test(password)) return { valid: false, message: "Password must contain at least one number." };
    if (!hasSpecialChar.test(password)) return { valid: false, message: "Password must contain at least one special character." };

    return { valid: true };
};

module.exports = {
    validatePassword
};