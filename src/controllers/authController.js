import User from "../models/userModel.js";
import { successResponse, errorResponse } from "../handlers/responseHandler.js";
import jwt from "jsonwebtoken"

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return errorResponse(res, "All fields are required", 400);
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return errorResponse(res, "User already exists", 400);
        }

        const user = await User.create({ name, email, password });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, __v, ...userData } = user.toObject();

        return successResponse(res, "User registered successfully", { user: userData, token }, 201);

    } catch (error) {
        console.log("Registration Error:", error);
        return errorResponse(res, "Registration failed", 500, error);
    }
};


export const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return errorResponse(res, "Email and password are required", 400);
        }

        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return errorResponse(res, "Invalid credentials", 400);
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return errorResponse(res, "Invalid credentials", 400);
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, __v, ...userData } = user.toObject();

        return successResponse(
            res,
            "Login successful",
            { user: userData, token },
            200
        );
    } catch (error) {
        console.log("Login Error:", error);

        return errorResponse(res, "Login Failed", 500, error)
    }
}

