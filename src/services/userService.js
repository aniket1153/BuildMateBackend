
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const userModel = require("../models/userModel");

// Generate JWT token
;

// Validate user ID
const validateId = (id) => {
    const userId = Number(id);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    return userId;
};

// Signup
// Signup
const signup = async (name, email, password) => {
    if (!name || !email || !password) {
        const error = new Error("Name, email and password are required");
        error.statusCode = 400;
        throw error;
    }

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        const error = new Error("Invalid input types");
        error.statusCode = 400;
        throw error;
    }

    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        const error = new Error("Please provide valid name and email");
        error.statusCode = 400;
        throw error;
    }

    if (password.length < 8) {
        const error = new Error("Password must contain at least 8 characters");
        error.statusCode = 400;
        throw error;
    }

    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await userModel.createUser(
        name,
        email,
        passwordHash
    );

    const tokens = await createTokenPair(user.id);

    return {
        user,
        ...tokens
    };
};

// Login
const login = async (email, password) => {
    if (!email || !password) {
        const error = new Error("Email and password are required");
        error.statusCode = 400;
        throw error;
    }

    email = email.trim().toLowerCase();

    const user = await userModel.findUserByEmail(email);

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
    };

    const tokens = await createTokenPair(user.id);

    return {
        user: safeUser,
        ...tokens
    };
};

// Get all users
const getAllUsers = async () => {
    return await userModel.getAllUsers();
};

// Get one user
const getUserById = async (id) => {
    const userId = validateId(id);

    const user = await userModel.getUserById(userId);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

// Update user
const updateUser = async (id, name, email) => {
    const userId = validateId(id);

    if (!name || !email ||
        typeof name !== "string" ||
        typeof email !== "string") {
        const error = new Error("Valid name and email are required");
        error.statusCode = 400;
        throw error;
    }

    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        const error = new Error("Please provide valid name and email");
        error.statusCode = 400;
        throw error;
    }

    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser && Number(existingUser.id) !== userId) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }

    const user = await userModel.updateUser(userId, name, email);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

// Delete user
const deleteUser = async (id) => {
    const userId = validateId(id);

    const deletedUser = await userModel.deleteUser(userId);

    if (!deletedUser) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return deletedUser;
};
// Generate access token
const generateAccessToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m" }
    );
};

// Generate refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token
const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Calculate refresh token expiry
const getRefreshExpiry = () => {
    const days = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);

    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

// Generate and store token pair
const createTokenPair = async (userId) => {
    const accessToken = generateAccessToken(userId);
    const refreshToken = generateRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);

    await userModel.createRefreshToken(
        userId,
        tokenHash,
        getRefreshExpiry()
    );

    return {
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
    };
};
// Refresh access token
const refreshAccessToken = async (refreshToken) => {
    if (
        typeof refreshToken !== "string" ||
        !/^[a-f0-9]{128}$/i.test(refreshToken)
    ) {
        const error = new Error("Invalid refresh token");
        error.statusCode = 401;
        throw error;
    }

    const oldTokenHash = hashRefreshToken(refreshToken);

    const existingToken = await userModel.findRefreshToken(oldTokenHash);

    if (!existingToken) {
        const error = new Error("Refresh token expired or revoked");
        error.statusCode = 401;
        throw error;
    }

    // Revoke old refresh token
    await userModel.revokeRefreshToken(oldTokenHash);

    // Generate new token pair
    const tokens = await createTokenPair(existingToken.user_id);

    return tokens;
};

// Logout
const logout = async (refreshToken) => {
    if (
        typeof refreshToken !== "string" ||
        !/^[a-f0-9]{128}$/i.test(refreshToken)
    ) {
        const error = new Error("Invalid refresh token");
        error.statusCode = 400;
        throw error;
    }

    const tokenHash = hashRefreshToken(refreshToken);

    await userModel.revokeRefreshToken(tokenHash);

    return true;
};
module.exports = {
    signup,
    login,
    refreshAccessToken,
    logout,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
