
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        console.log("Attempting MongoDB connection...");
        const connectionInstance = await mongoose.connect(
            process.env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 10000,
            }
        );

        console.log(
            `MongoDB connected: ${connectionInstance.connection.host}`
        );
    } catch (error) {
        console.log("MongoDB connection error:", error.message);
        process.exit(1);
    }
};

export default connectDB;
