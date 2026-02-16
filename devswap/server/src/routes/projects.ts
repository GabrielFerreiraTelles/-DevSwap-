import { Router } from 'express';
import { Project } from '../types/index.js';

const router = Router();

// Mock data
let projects: Project[] = [
  {
    id: 1,
    title: 'Sistema de Autenticação JWT',
    description: 'Preciso de um sistema completo de autenticação usando JWT para minha aplicação React. Deve incluir login, registro, recuperação de senha e refresh token.',
    budget: 1500,
    tags: ['React', 'Node.js', 'JWT', 'MongoDB'],
    createdAt: '2024-01-15',
    status: 'open',
    technologies: ['React', 'Node.js'],
    ownerId: 1,
    deadline: 30,
    urgent: false,
    priority: 0,
    candidates: [
      {
        id: 1,
        userId: 2,
        projectId: 1,
        appliedAt: new Date('2024-01-15T09:00:00').toISOString(),
        status: 'pending',
        message: 'Tenho experiência com JWT e React',
      },
      {
        id: 2,
        userId: 3,
        projectId: 1,
        appliedAt: new Date('2024-01-15T10:00:00').toISOString(),
        status: 'pending',
        message: 'Já desenvolvi sistemas similares',
      },
    ],
  },
  {
    id: 2,
    title: 'API REST para E-commerce',
    description: 'Desenvolvimento de API REST completa para plataforma de e-commerce com endpoints para produtos, carrinho, checkout e pagamentos.',
    budget: 3000,
    tags: ['Node.js', 'Express', 'PostgreSQL', 'Stripe'],
    createdAt: '2024-01-14',
    status: 'open',
    technologies: ['Node.js', 'PostgreSQL'],
    ownerId: 2,
    deadline: 45,
    urgent: false,
    priority: 0,
  },
  {
    id: 3,
    title: 'Dashboard Analytics',
    description: 'Criação de dashboard interativo com gráficos e métricas em tempo real usando Chart.js e React.',
    budget: 2000,
    tags: ['React', 'Chart.js', 'API'],
    createdAt: '2024-01-13',
    status: 'open',
    technologies: ['React'],
    ownerId: 3,
    deadline: 20,
    urgent: false,
    priority: 0,
  },
  {
    id: 4,
    title: 'Sistema de Pagamentos',
    description: 'Integração com gateway de pagamento e sistema de checkout completo.',
    budget: 2500,
    tags: ['Node.js', 'Stripe', 'API'],
    createdAt: '2024-01-12',
    status: 'in-progress',
    technologies: ['Node.js'],
    ownerId: 1,
    deadline: 25,
    selectedCandidateId: 2,
    urgent: false,
    priority: 0,
    candidates: [
      {
        id: 3,
        userId: 2,
        projectId: 4,
        appliedAt: new Date('2024-01-12T08:00:00').toISOString(),
        status: 'accepted',
        message: 'Tenho experiência com integrações de pagamento',
      },
    ],
  },
];

// GET /api/projects - List all projects
router.get('/', (req, res) => {
  const { search, technology, budget, status } = req.query;
  
  let filtered = [...projects];
  
  if (search) {
    const searchLower = (search as string).toLowerCase();
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      p.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }
  
  if (technology && technology !== 'all') {
    filtered = filtered.filter(p => p.technologies.includes(technology as string));
  }
  
  if (budget && budget !== 'all') {
    const [min, max] = (budget as string).split('-').map(Number);
    if (max) {
      filtered = filtered.filter(p => p.budget >= min && p.budget <= max);
    } else {
      filtered = filtered.filter(p => p.budget >= min);
    }
  }
  
  if (status && status !== 'all') {
    filtered = filtered.filter(p => p.status === status);
  }
  
  // Sort by priority (urgent first), then by creation date
  filtered.sort((a, b) => {
    const priorityA = a.priority || 0;
    const priorityB = b.priority || 0;
    if (priorityA !== priorityB) {
      return priorityB - priorityA; // Higher priority first
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  
  res.json(filtered);
});

// GET /api/projects/:id - Get project by ID
router.get('/:id', (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.id));
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

// POST /api/projects - Create new project
router.post('/', (req, res) => {
  const { title, description, budget, originalBudget, tags, technologies, deadline, urgent, milestones, attachments, priority } = req.body;
  
  if (!title || !description || !budget) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const newProject: Project = {
    id: projects.length + 1,
    title,
    description,
    budget: parseFloat(budget),
    originalBudget: originalBudget ? parseFloat(originalBudget) : undefined,
    tags: tags || [],
    technologies: technologies || [],
    createdAt: new Date().toISOString(),
    status: 'open',
    ownerId: 1, // Mock user ID
    deadline: deadline || 30,
    urgent: urgent || false,
    milestones: milestones || [],
    attachments: attachments || [],
    priority: priority || (urgent ? 100 : 0),
  };
  
  // Insert urgent projects at the beginning, others at the end
  if (urgent) {
    projects.unshift(newProject);
  } else {
    projects.push(newProject);
  }
  
  res.status(201).json(newProject);
});

// PUT /api/projects/:id - Update project
router.put('/:id', (req, res) => {
  const projectIndex = projects.findIndex(p => p.id === parseInt(req.params.id));
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  const updatedProject = { ...projects[projectIndex], ...req.body };
  projects[projectIndex] = updatedProject;
  
  // If project is being marked as completed, return info for rating
  if (req.body.status === 'completed' && updatedProject.selectedCandidateId) {
    return res.json({
      project: updatedProject,
      canRate: true,
      candidateId: updatedProject.selectedCandidateId,
      ownerId: updatedProject.ownerId,
    });
  }
  
  res.json(updatedProject);
});

// DELETE /api/projects/:id - Delete project
router.delete('/:id', (req, res) => {
  const projectIndex = projects.findIndex(p => p.id === parseInt(req.params.id));
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  projects.splice(projectIndex, 1);
  res.json({ message: 'Project deleted' });
});

// POST /api/projects/:id/apply - Apply to a project (with optional message)
router.post('/:id/apply', (req, res) => {
  const projectId = parseInt(req.params.id);
  const { userId, message } = req.body;
  const currentUserId = userId || 2; // Mock candidate user ID
  
  const project = projects.find(p => p.id === projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  if (project.status !== 'open') {
    return res.status(400).json({ error: 'Project is not open for applications' });
  }
  
  // Initialize candidates array if it doesn't exist
  if (!project.candidates) {
    project.candidates = [];
  }
  
  // Check if user already applied
  const existingApplication = project.candidates.find(c => c.userId === currentUserId);
  if (existingApplication) {
    return res.status(400).json({ error: 'You have already applied to this project' });
  }
  
  // Add new candidate
  const newCandidate = {
    id: project.candidates.length + 1,
    userId: currentUserId,
    projectId,
    appliedAt: new Date().toISOString(),
    status: 'pending' as const,
    message: message || undefined,
  };
  
  project.candidates.push(newCandidate);
  
  res.status(201).json({ candidate: newCandidate, project });
});

// POST /api/projects/:id/accept-candidate - Accept a candidate (creates conversation automatically)
router.post('/:id/accept-candidate', async (req, res) => {
  const projectId = parseInt(req.params.id);
  const { candidateId } = req.body;
  
  const project = projects.find(p => p.id === projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  // Update candidate status
  if (project.candidates) {
    const candidate = project.candidates.find(c => c.userId === candidateId);
    if (candidate) {
      candidate.status = 'accepted';
    }
  }
  
  // Update project status and selected candidate
  project.status = 'in-progress';
  project.selectedCandidateId = candidateId;
  
  // Create conversation automatically
  try {
    const messagesModule = await import('./messages.js');
    const conversation = await messagesModule.createConversationForProject(
      projectId,
      project.title,
      candidateId,
      project.deadline
    );
    
    res.json({
      project,
      conversation,
      message: 'Candidato aceito e conversa criada. Redirecionando...',
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.json({
      project,
      message: 'Candidato aceito. Acesse Mensagens para ver a conversa.',
    });
  }
});

export default router;
