import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service.js';
import { parsePagination } from '../utils/pagination.js';
import prisma from '../utils/prisma.js';

export class ProjectController {
  private projectService: ProjectService;

  constructor() {
    this.projectService = new ProjectService();
  }

  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const pagination = parsePagination({
        page: req.query.page as string,
        limit: req.query.limit as string
      });
      
      const result = await this.projectService.getUserProjects(userId, pagination);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const project = await this.projectService.getProjectById(id);
      res.status(200).json(project);
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const project = await this.projectService.createProject(userId, req.body);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const project = await this.projectService.updateProject(id, req.body);
      res.status(200).json(project);
    } catch (error) {
      next(error);
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      await this.projectService.toggleArchive(id);
      res.status(200).json({ message: 'Project archived status toggled successfully' });
    } catch (error) {
      next(error);
    }
  };

  public addTeamMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const { email, role } = req.body;

      if (!email) {
        res.status(400).json({ message: 'Email address is required' });
        return;
      }

      // Find user by email
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        res.status(404).json({ message: `User with email ${email} not found` });
        return;
      }

      // Find project and its teamId
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: { team: true }
      });

      if (!project) {
        res.status(404).json({ message: 'Project not found' });
        return;
      }

      // Check if user is already a member
      const existingMember = await prisma.teamMember.findUnique({
        where: {
          userId_teamId: {
            userId: user.id,
            teamId: project.teamId
          }
        }
      });

      if (existingMember) {
        res.status(400).json({ message: 'User is already a member of this project team' });
        return;
      }

      // Create new TeamMember
      const newMember = await prisma.teamMember.create({
        data: {
          userId: user.id,
          teamId: project.teamId,
          role: role || 'DEVELOPER'
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true, avatar: true }
          }
        }
      });

      res.status(201).json({
        message: 'Team member added successfully',
        member: newMember
      });
    } catch (error) {
      next(error);
    }
  };
}
