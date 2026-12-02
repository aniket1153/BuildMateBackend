
const userService = require("../services/userService");

// Signup controller
// Signup controller
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const result = await userService.signup(
            name,
            email,
            password
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result
        });

    } catch (error) {
        console.error("SIGNUP ERROR:", error);

        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Login controller
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await userService.login(email, password);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers();

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

// Get user by ID
const getUserById = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to fetch user"
        });
    }
};

// Get logged-in user
const getMe = async (req, res) => {
    try {
        const user = await userService.getUserById(req.user.id);

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to fetch profile"
        });
    }
};

// Update user
const updateUser = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await userService.updateUser(
            req.params.id,
            name,
            email
        );

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to update user"
        });
    }
};

// Delete user
const deleteUser = async (req, res) => {
    try {
        const result = await userService.deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
            data: result
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to delete user"
        });
    }
};
// Refresh token controller
const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        const result = await userService.refreshAccessToken(
            refreshToken
        );

        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: result
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Logout controller
const logout = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        await userService.logout(refreshToken);

        res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};
module.exports = {
    signup,
    login,
    getAllUsers,
    getUserById,
    getMe,
    updateUser,
    deleteUser,
    refreshToken,
    logout
};
