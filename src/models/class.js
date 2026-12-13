
const pool = require("../config/db");

async function checkTimeOverlap(classDate, startTime, endTime, excludeId = null) {
    const values = [classDate, startTime, endTime];

    let query = `
        SELECT id, title, start_time, end_time
        FROM classes
        WHERE class_date = $1
        AND start_time < $3
        AND end_time > $2
    `;

    if (excludeId !== null) {
        values.push(excludeId);
        query += ` AND id != $${values.length}`;
    }

    const result = await pool.query(query, values);

    if (result.rows.length > 0) {
        const error = new Error(
            "На это время уже запланировано другое занятие"
        );
        error.statusCode = 409;
        throw error;
    }
}

async function getAllClasses(date, status) {
    let query = `
        SELECT
            c.*,
            s.name AS subject_name,
            t.full_name AS teacher_name
        FROM classes c
        LEFT JOIN subjects s ON c.subject_id = s.id
        LEFT JOIN teachers t ON c.teacher_id = t.id
        WHERE 1=1
    `;

    const values = [];

    if (date) {
        values.push(date);
        query += ` AND c.class_date = $${values.length}`;
    }

    if (status) {
        values.push(status);
        query += ` AND c.status = $${values.length}`;
    }

    query += " ORDER BY c.class_date, c.start_time";

    const result = await pool.query(query, values);
    return result.rows;
}

async function createClass(data) {
    const {
        title,
        class_date,
        start_time,
        end_time,
        description,
        classroom,
        subject_id,
        teacher_id
    } = data;

    await checkTimeOverlap(class_date, start_time, end_time);

    const result = await pool.query(
        `INSERT INTO classes
        (title, class_date, start_time, end_time, description,
        classroom, subject_id, teacher_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
            title,
            class_date,
            start_time,
            end_time,
            description || null,
            classroom || null,
            subject_id || null,
            teacher_id || null
        ]
    );

    return result.rows[0];
}

async function updateClass(id, data) {
    const {
        title,
        class_date,
        start_time,
        end_time,
        description,
        classroom,
        subject_id,
        teacher_id
    } = data;

    await checkTimeOverlap(class_date, start_time, end_time, id);

    const result = await pool.query(
        `UPDATE classes SET
        title = $1,
        class_date = $2,
        start_time = $3,
        end_time = $4,
        description = $5,
        classroom = $6,
        subject_id = $7,
        teacher_id = $8
        WHERE id = $9
        RETURNING *`,
        [
            title,
            class_date,
            start_time,
            end_time,
            description || null,
            classroom || null,
            subject_id || null,
            teacher_id || null,
            id
        ]
    );

    return result.rows[0];
}

async function deleteClass(id) {
    const result = await pool.query(
        "DELETE FROM classes WHERE id = $1 RETURNING *",
        [id]
    );

    return result.rows[0];
}

async function updateStatus(id, status) {
    const result = await pool.query(
        "UPDATE classes SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
    );

    return result.rows[0];
}

async function getDailyStatistics(date) {
    const result = await pool.query(
        `SELECT
            COUNT(*) AS total_classes,
            COUNT(*) FILTER (WHERE status = 'Выполнено') AS completed_classes,
            COUNT(*) FILTER (WHERE status = 'Предстоит') AS upcoming_classes,
            COALESCE(
                SUM(EXTRACT(EPOCH FROM (end_time - start_time)) / 60),
                0
            ) AS total_minutes
        FROM classes
        WHERE class_date = $1`,
        [date]
    );

    return result.rows[0];
}

module.exports = {
    getAllClasses,
    createClass,
    updateClass,
    deleteClass,
    updateStatus,
    getDailyStatistics
};
