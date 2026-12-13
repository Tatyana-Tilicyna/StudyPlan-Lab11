const pool = require("../config/db");

async function getAllTeachers() {
    const result = await pool.query(
        "SELECT * FROM teachers ORDER BY full_name"
    );
    return result.rows;
}

async function createTeacher(fullName, email) {
    const result = await pool.query(
        "INSERT INTO teachers (full_name, email) VALUES ($1, $2) RETURNING *",
        [fullName, email || null]
    );
    return result.rows[0];
}

module.exports = {
    getAllTeachers,
    createTeacher
};