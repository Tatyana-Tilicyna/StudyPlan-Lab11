const pool = require("../config/db");

async function getAllSubjects() {
    const result = await pool.query(
        "SELECT * FROM subjects ORDER BY name"
    );
    return result.rows;
}

async function createSubject(name, description) {
    const result = await pool.query(
        "INSERT INTO subjects (name, description) VALUES ($1, $2) RETURNING *",
        [name, description || null]
    );
    return result.rows[0];
}

module.exports = {
    getAllSubjects,
    createSubject
};