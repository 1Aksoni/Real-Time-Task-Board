import authRoutes from "./authRoutes.js"
import taskRoutes from "./taskRoutes.js"
const allRoutes = (app) => {
    app.use("/api/v1/auth", authRoutes);
    app.use("/api/v1/task", taskRoutes);
}

export default allRoutes;