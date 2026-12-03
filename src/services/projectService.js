const projectModel = require("../models/projectModel");

// Validate project ID
const validateProjectId = (id) => {
    const projectId = Number(id);

    if (!Number.isSafeInteger(projectId) || projectId <= 0) {
        const error = new Error("Invalid project ID");
        error.statusCode = 400;
        throw error;
    }

    return projectId;
};

// Validate project data
const validateProjectData = ({
    name,
    description,
    status,
    startDate,
    dueDate
}) => {
    if (typeof name !== "string" || !name.trim()) {
        const error = new Error("Project name is required");
        error.statusCode = 400;
        throw error;
    }

    if (name.trim().length > 150) {
        const error = new Error("Project name cannot exceed 150 characters");
        error.statusCode = 400;
        throw error;
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
    ) {
        const error = new Error("Description must be a string");
        error.statusCode = 400;
        throw error;
    }

    const validStatuses = ["active", "completed", "on_hold"];

    if (!validStatuses.includes(status)) {
        const error = new Error("Invalid project status");
        error.statusCode = 400;
        throw error;
    }

    const validateDate = (date, fieldName) => {
        if (date === null || date === undefined || date === "") {
            return;
        }

        if (
            typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            const error = new Error(`${fieldName} must use YYYY-MM-DD format`);
            error.statusCode = 400;
            throw error;
        }

        const parsedDate = new Date(`${date}T00:00:00.000Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            const error = new Error(`Invalid ${fieldName}`);
            error.statusCode = 400;
            throw error;
        }
    };

    validateDate(startDate, "Start date");
    validateDate(dueDate, "Due date");

    if (startDate && dueDate && dueDate < startDate) {
        const error = new Error("Due date cannot be before start date");
        error.statusCode = 400;
        throw error;
    }
};

// Create project
const createProject = async (ownerId, data) => {
    const {
        name,
        description = null,
        status = "active",
        startDate = null,
        dueDate = null
    } = data;

    validateProjectData({
        name,
        description,
        status,
        startDate,
        dueDate
    });

    return await projectModel.createProject(
        ownerId,
        name.trim(),
        description ? description.trim() : null,
        status,
        startDate || null,
        dueDate || null
    );
};

// Get all projects
const getAllProjects = async (ownerId) => {
    return await projectModel.getAllProjects(ownerId);
};

// Get project by ID
const getProjectById = async (id, ownerId) => {
    const projectId = validateProjectId(id);

    const project = await projectModel.getProjectById(
        projectId,
        ownerId
    );

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};

// Update project
const updateProject = async (id, ownerId, data) => {
    const projectId = validateProjectId(id);

    const {
        name,
        description = null,
        status = "active",
        startDate = null,
        dueDate = null
    } = data;

    validateProjectData({
        name,
        description,
        status,
        startDate,
        dueDate
    });

    const project = await projectModel.updateProject(
        projectId,
        ownerId,
        name.trim(),
        description ? description.trim() : null,
        status,
        startDate || null,
        dueDate || null
    );

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};

// Delete project
const deleteProject = async (id, ownerId) => {
    const projectId = validateProjectId(id);

    const project = await projectModel.deleteProject(
        projectId,
        ownerId
    );

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};

module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
};