import { Router } from 'express';
import { Project } from '../types/index.js';

const router = Router();

// In-memory storage (temporary until database implementation)
let projects: Project[] = [];
let nextId = 1;

// Get all projects
router.get('/', (req, res) => {
  const { status, tech, budget, search } = req.query;
  
  let filteredProjects = [...projects];
  
  // Filter by status
  if (status && status !== 'all') {
    filteredProjects = filteredProjects.filter(p => p.status === status);
  }
  
  // Filter by technology
  if (tech && tech !== 'all') {
    filteredProjects = filteredProjects.filter(p => 
      p.technologies.includes(tech as string)
    );
  }
  
  // Filter by budget range
  if (budget && budget !== 'all') {
    const [min, max] = (budget as string).split('-').map(Number);
    filteredProjects = filteredProjects.filter(p => 
      p.budget >= min && p.budget <= max
    );
  }
  
  // Search by title/description
  if (search) {
    const searchTerm = (search as string).toLowerCase();
    filteredProjects = filteredProjects.filter(p =>
      p.title.toLowerCase().includes(searchTerm) ||
      p.description.toLowerCase().includes(searchTerm)
    );
  }
  
  res.json(filteredProjects);
});

// Get project by ID
router.get('/:id', (req, res) => {
  const projectId = parseInt(req.params.id);
  const project = projects.find(p => p.id === projectId);
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  res.json(project);
});

// Create project
router.post('/', (req, res) => {
  const projectData: Project = {
    id: nextId++,
    ...req.body,
    createdAt: new Date().toISOString(),
    status: 'open'
  };
  
  projects.push(projectData);
  res.status(201).json(projectData);
});

// Update project
router.put('/:id', (req, res) => {
  const projectId = parseInt(req.params.id);
  const projectIndex = projects.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  projects[projectIndex] = { ...projects[projectIndex], ...req.body };
  res.json(projects[projectIndex]);
});

// Delete project
router.delete('/:id', (req, res) => {
  const projectId = parseInt(req.params.id);
  const projectIndex = projects.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  projects.splice(projectIndex, 1);
  res.json({ message: 'Project deleted successfully' });
});

// Accept candidate
router.post('/:id/accept-candidate', (req, res) => {
  const projectId = parseInt(req.params.id);
  const { candidateId } = req.body;
  
  const project = projects.find(p => p.id === projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  // Update project status and selected candidate
  project.status = 'in-progress';
  project.selectedCandidateId = candidateId;
  
  res.json(project);
});

export default router;
