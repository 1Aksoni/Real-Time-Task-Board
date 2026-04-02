import mongoose from "mongoose";

export const dbConnect = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Database connected successfully!");
    } catch (error) {
        console.log("Database connection error.", error);
        process.exit(1)
    }
}