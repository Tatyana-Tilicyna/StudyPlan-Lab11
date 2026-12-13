require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./src/config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const subjectRoutes = require("./src/routes/subjectRoutes");
const teacherRoutes = require("./src/routes/teacherRoutes");
const classRoutes = require("./src/routes/classRoutes");
const errorHandler = require("./src/middleware/errorHandler");

app.use("/api/subjects", subjectRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/classes", classRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Study Schedule API работает"
    });
});

app.get("/test-db", async (req, res, next) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "Подключение к PostgreSQL успешно",
            time: result.rows[0].now
        });
    } catch (error) {
        next(error);
    }
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});

process.on("SIGINT", () => {
    server.close(async () => {
        await pool.end();
        console.log("Подключение к PostgreSQL закрыто");
        process.exit(0);
    });
});
