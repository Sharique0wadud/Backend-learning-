import express from "express";
import cookieParser from "cookie-parser"
import cors from "cors"

const app = express();

// Middleware
app.use(express.json({limit:"16kb"}));
app.use(express.urlencoded({ extended: true,limit:"16kb"}));
app.use(express.static("public"))
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
app.use(cookieParser());
//routes import 
import userRouter from './routes/user.routes.js'
//routes declaration
app.use("/api/v1/users",userRouter);
// Routes
// app.get("/", (req, res) => {
//     res.send("Server running successfully!");
// });

app.use((err, req, res, next) => {
    const statusCode = Number.isInteger(err.statusCode)
        ? err.statusCode
        : 500;

    console.error("ERROR:", err);

    res.status(statusCode).json({
        success: false,
        message: err.message || err.error?.message || "Internal Server Error",
        errors: err.errors || []
    });
});


export default app;
