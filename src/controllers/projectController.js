const projectService = require("../services/projectService");

// Create project
const createProject = async (req, res) => {
    try {
        const project = await projectService.createProject(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        console.error("CREATE PROJECT ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Get all projects
const getAllProjects = async (req, res) => {
    try {
        const projects = await projectService.getAllProjects(
            req.user.id
        );

        return res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        console.error("GET PROJECTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch projects"
        });
    }
};

// Get project by ID
const getProjectById = async (req, res) => {
    try {
        const project = await projectService.getProjectById(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: project
        });

    } catch (error) {
        console.error("GET PROJECT ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to fetch project"
        });
    }
};

// Update project
const updateProject = async (req, res) => {
    try {
        const project = await projectService.updateProject(
            req.params.id,
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        console.error("UPDATE PROJECT ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to update project"
        });
    }
};

// Delete project
const deleteProject = async (req, res) => {
    try {
        const result = await projectService.deleteProject(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully",
            data: result
        });

    } catch (error) {
        console.error("DELETE PROJECT ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to delete project"
        });
    }
};

module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
};