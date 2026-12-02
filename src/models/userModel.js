
const pool = require("../config/db");

// Find user using email
const findUserByEmail = async (email) => {
    const query = `
        SELECT *
        FROM users
        WHERE email = $1
    `;

    const result = await pool.query(query, [email]);

    return result.rows[0];
};

// Get all users
const getAllUsers = async () => {
    const query = `
        SELECT id, name, email, created_at
        FROM users
        ORDER BY id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Get user by ID
const getUserById = async (id) => {
    const query = `
        SELECT id, name, email, created_at
        FROM users
        WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};

// Create user
const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, created_at
    `;

    const result = await pool.query(query, [
        name,
        email,
        passwordHash
    ]);

    return result.rows[0];
};

// Update user
const updateUser = async (id, name, email) => {
    const query = `
        UPDATE users
        SET name = $1, email = $2
        WHERE id = $3
        RETURNING id, name, email, created_at
    `;

    const result = await pool.query(query, [
        name,
        email,
        id
    ]);

    return result.rows[0];
};

// Delete user
const deleteUser = async (id) => {
    const query = `
        DELETE FROM users
        WHERE id = $1
        RETURNING id
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};
// Create refresh token
const createRefreshToken = async (userId, tokenHash, expiresAt) => {
    const query = `
        INSERT INTO refresh_tokens
        (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)
        RETURNING id
    `;

    const result = await pool.query(query, [
        userId,
        tokenHash,
        expiresAt
    ]);

    return result.rows[0];
};

// Find refresh token
const findRefreshToken = async (tokenHash) => {
    const query = `
        SELECT *
        FROM refresh_tokens
        WHERE token_hash = $1
          AND revoked_at IS NULL
          AND expires_at > NOW()
    `;

    const result = await pool.query(query, [tokenHash]);

    return result.rows[0];
};

// Revoke refresh token
const revokeRefreshToken = async (tokenHash) => {
    const query = `
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE token_hash = $1
          AND revoked_at IS NULL
        RETURNING id
    `;

    const result = await pool.query(query, [tokenHash]);

    return result.rows[0];
};

module.exports = {
    findUserByEmail,
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,

    createRefreshToken,
    findRefreshToken,
    revokeRefreshToken
};