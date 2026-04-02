import Task from "../models/todoModel.js";
import { successResponse, errorResponse } from "../handlers/responseHandler.js";

export const getTasks = async (req, res) => {
    try {
        const { search, status } = req.query;

        let query = {};

        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        if (status) {
            query.status = status;
        }

        const tasks = await Task.find(query)
            .populate('createdBy', 'name email')
            .populate('lastEditedBy', 'name email')
            .sort({ createdAt: -1 });

        return successResponse(res, "Tasks fetched successfully", tasks);

    } catch (error) {
        return errorResponse(res, "Failed to fetch tasks", 500, error);
    }
};

export const createTask = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return errorResponse(res, "Title is required", 400);
        }

        const task = await Task.create({
            title,
            description,
            status: "todo",
            user: req.user.id,
            createdBy: req.user.id,
            lastEditedBy: req.user.id,
            updatedAt: new Date()
        });

        await task.populate(['createdBy', 'lastEditedBy'], 'name email');

        req.io.emit("task:created", task);

        return successResponse(res, "Task created successfully", task, 201);
    } catch (error) {
        return errorResponse(res, "Failed to create task", 500, error);
    }
};

export const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, updatedAt } = req.body;

        const currentTask = await Task.findById(id);

        if (!currentTask) {
            return errorResponse(res, "Task not found", 404);
        }

        const clientUpdateTime = new Date(updatedAt);
        const serverUpdateTime = new Date(currentTask.updatedAt);

        if (clientUpdateTime < serverUpdateTime) {
            await currentTask.populate(['createdBy', 'lastEditedBy'], 'name email');
            return successResponse(res, "Update conflict - server version is newer", currentTask);
        }

        const updatedTask = await Task.findByIdAndUpdate(
            id,
            {
                title: title || currentTask.title,
                description: description !== undefined ? description : currentTask.description,
                status: status || currentTask.status,
                lastEditedBy: req.user.id,
                updatedAt: new Date()
            },
            { new: true }
        ).populate(['createdBy', 'lastEditedBy'], 'name email');

        req.io.emit("task:updated", updatedTask);

        return successResponse(res, "Task updated successfully", updatedTask);
    } catch (error) {
        return errorResponse(res, "Failed to update task", 500, error);
    }
};

export const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedTask = await Task.findByIdAndDelete(id);

        if (!deletedTask) {
            return errorResponse(res, "Task not found", 404);
        }

        req.io.emit("task:deleted", { _id: id });

        return successResponse(res, "Task deleted successfully");
    } catch (error) {
        return errorResponse(res, "Failed to delete task", 500, error);
    }
};