
require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time, current_database() AS database_name"
        );

        console.log("Database connected successfully!");
        console.log("Database:", result.rows[0].database_name);
        console.log("Time:", result.rows[0].current_time);

        app.listen(PORT, () => {
            console.log(`BuildMate server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
