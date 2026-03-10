import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();

// Get all projects (Público)
router.get('/', async (req, res) => {
  try {
    const { status, tech, search } = req.query;
    
    // Construir a query de pesquisa dinâmica
    const queryConditions: any = {};
    
    if (status && status !== 'all') {
      queryConditions.status = String(status);
    }
    
    if (search && search !== '') {
      const searchTerm = String(search);
      queryConditions.OR = [
        { title: { contains: searchTerm } },
        { description: { contains: searchTerm } }
      ];
    }

    const projects = await prisma.project.findMany({
      where: queryConditions,
      include: {
        owner: {
          select: { id: true, name: true, avatar: true }
        },
        candidates: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    
    let filteredProjects = projects;

    // Apply regex filtering for search term if present (post-Prisma query)
    if (search && search !== '') {
      const searchTerm = String(search);
      const regex = new RegExp(searchTerm, 'i'); // Case-insensitive regex
      filteredProjects = filteredProjects.filter((p: any) => 
        regex.test(String(p.title || '')) || regex.test(String(p.description || ''))
      );
    }

    // Filtragem JSON por tecnologia (prisma mysql não lida facilmente com JSON array na busca direta sem raw queries complexas)
    if (tech && tech !== 'all') {
      const techString = String(tech);
      filteredProjects = filteredProjects.filter((p: any) => {
        try {
          const techs = JSON.parse(p.technologies);
          return techs.includes(techString);
        } catch(e) { return false; }
      });
    }

    // Remapear campos JSON para formato esperado no frontend
    const formattedProjects = filteredProjects.map((p: any) => ({
      ...p,
      budget: Number(p.budget),
      tags: p.tags ? JSON.parse(p.tags) : [],
      technologies: p.technologies ? JSON.parse(p.technologies) : [],
    }));

    res.json(formattedProjects);
  } catch (error) {
    console.error('❌ Error fetching projects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get project by ID (Público)
router.get('/:id', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: {
          select: { id: true, name: true, avatar: true }
        },
        candidates: {
          include: {
            user: { select: { id: true, name: true, avatar: true, rating: true } }
          }
        },
        milestones: true,
        attachments: true,
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json({
      ...project,
      budget: Number(project.budget),
      tags: project.tags ? JSON.parse(project.tags) : [],
      technologies: project.technologies ? JSON.parse(project.technologies) : [],
    });
  } catch (error) {
    console.error('❌ Error fetching project:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create project (Protegido)
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const { title, description, budget, tags, technologies, deadline, urgent } = req.body;

    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newProject = await prisma.project.create({
      data: {
        title,
        description,
        budget,
        tags: JSON.stringify(tags || []),
        technologies: JSON.stringify(technologies || []),
        deadline: deadline || 7,
        urgent: urgent || false,
        status: 'open',
        ownerId: user.id
      }
    });
    
    res.status(201).json(newProject);
  } catch (error) {
    console.error('❌ Error creating project:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update project (Protegido - Apenas Owner)
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const projectId = parseInt(req.params.id);
    const updates = req.body;
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    
    if (!user || !project) return res.status(404).json({ error: 'Not found' });
    if (project.ownerId !== user.id) return res.status(403).json({ error: 'Forbidden' });

    const updateData: any = { ...updates };
    if (updateData.tags) updateData.tags = JSON.stringify(updateData.tags);
    if (updateData.technologies) updateData.technologies = JSON.stringify(updateData.technologies);

    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: updateData
    });
    
    res.json(updatedProject);
  } catch (error) {
    console.error('❌ Error updating project:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete project (Protegido - Apenas Owner)
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const projectId = parseInt(req.params.id);
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    
    if (!user || !project) return res.status(404).json({ error: 'Not found' });
    if (project.ownerId !== user.id) return res.status(403).json({ error: 'Forbidden' });

    await prisma.project.delete({
      where: { id: projectId }
    });
    
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting project:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Accept candidate (Protegido - Apenas Owner)
router.post('/:id/accept-candidate', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const projectId = parseInt(req.params.id);
    const { candidateId } = req.body;
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    
    if (!user || !project) return res.status(404).json({ error: 'Not found' });
    if (project.ownerId !== user.id) return res.status(403).json({ error: 'Forbidden' });
    
    // Atualiza status do projeto e candidato selecionado
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        status: 'in-progress',
        selectedCandidateId: candidateId
      }
    });

    // Atualiza status do Candidate para accepted
    await prisma.candidate.updateMany({
      where: { projectId: projectId, userId: candidateId },
      data: { status: 'accepted' }
    });
    
    res.json(updatedProject);
  } catch (error) {
    console.error('❌ Error accepting candidate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
