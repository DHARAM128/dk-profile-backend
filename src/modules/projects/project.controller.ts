import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Project, PROJECT_STATUSES, type ProjectStatus } from "./project.model.js";

interface ProjectPayload {
  projectName?: unknown;
  customerName?: unknown;
  location?: unknown;
  contractAmount?: unknown;
  status?: unknown;
}

const isValidStatus = (value: unknown): value is ProjectStatus =>
  typeof value === "string" && PROJECT_STATUSES.includes(value as ProjectStatus);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const createProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const { projectName, customerName, location, contractAmount, status } =
      req.body as ProjectPayload;

    if (!isNonEmptyString(projectName) || !isNonEmptyString(customerName) || !isNonEmptyString(location)) {
      res.status(400).json({
        success: false,
        message: "projectName, customerName, and location are required non-empty strings",
      });
      return;
    }

    if (typeof contractAmount !== "number" || Number.isNaN(contractAmount) || contractAmount < 0) {
      res.status(400).json({
        success: false,
        message: "contractAmount must be a non-negative number",
      });
      return;
    }

    if (status !== undefined && !isValidStatus(status)) {
      res.status(400).json({
        success: false,
        message: `status must be one of: ${PROJECT_STATUSES.join(", ")}`,
      });
      return;
    }

    const project = await Project.create({
      projectName: projectName.trim(),
      customerName: customerName.trim(),
      location: location.trim(),
      contractAmount,
      ...(status !== undefined ? { status } : {}),
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    const statusCode = error instanceof mongoose.Error.ValidationError ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create project",
    });
  }
};

export const getProjects = async (_req: Request, res: Response): Promise<void> => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch projects",
    });
  }
};

export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid project ID format" });
      return;
    }

    const project = await Project.findById(id);
    if (!project) {
      res.status(404).json({ success: false, message: "Project not found" });
      return;
    }

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch project",
    });
  }
};

export const updateProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid project ID format" });
      return;
    }

    const { projectName, customerName, location, contractAmount, status } =
      req.body as ProjectPayload;

    const updates: Record<string, unknown> = {};

    if (projectName !== undefined) {
      if (!isNonEmptyString(projectName)) {
        res.status(400).json({ success: false, message: "projectName must be a non-empty string" });
        return;
      }
      updates.projectName = projectName.trim();
    }

    if (customerName !== undefined) {
      if (!isNonEmptyString(customerName)) {
        res.status(400).json({ success: false, message: "customerName must be a non-empty string" });
        return;
      }
      updates.customerName = customerName.trim();
    }

    if (location !== undefined) {
      if (!isNonEmptyString(location)) {
        res.status(400).json({ success: false, message: "location must be a non-empty string" });
        return;
      }
      updates.location = location.trim();
    }

    if (contractAmount !== undefined) {
      if (typeof contractAmount !== "number" || Number.isNaN(contractAmount) || contractAmount < 0) {
        res.status(400).json({
          success: false,
          message: "contractAmount must be a non-negative number",
        });
        return;
      }
      updates.contractAmount = contractAmount;
    }

    if (status !== undefined) {
      if (!isValidStatus(status)) {
        res.status(400).json({
          success: false,
          message: `status must be one of: ${PROJECT_STATUSES.join(", ")}`,
        });
        return;
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update",
      });
      return;
    }

    const project = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      res.status(404).json({ success: false, message: "Project not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    const statusCode = error instanceof mongoose.Error.ValidationError ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update project",
    });
  }
};

export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid project ID format" });
      return;
    }

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      res.status(404).json({ success: false, message: "Project not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete project",
    });
  }
};
