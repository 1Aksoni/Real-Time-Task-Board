import mongoose from "mongoose";

const todoSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },

        description: { type: String, trim: true },

        status: {
            type: String,
            enum: ["todo", "in-progress", "done"],
            default: "todo"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        lastEditedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        updatedAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);


const Todo = mongoose.model("Todo", todoSchema);

export default Todo;