import { Router } from 'express';

const router = Router();

// Mock notifications data
let notifications = [
  {
    id: 1,
    type: 'project',
    title: 'Novo candidato no projeto',
    message: 'Maria Santos se candidatou ao projeto "Sistema de Autenticação JWT"',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    read: false,
    link: '/project/1',
  },
  {
    id: 2,
    type: 'success',
    title: 'Projeto aceito',
    message: 'Sua participação no projeto "API REST" foi aceita!',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    read: false,
    link: '/messages',
  },
  {
    id: 3,
    type: 'info',
    title: 'Nova mensagem',
    message: 'Você recebeu uma nova mensagem de Pedro Oliveira',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    read: true,
    link: '/messages',
  },
  {
    id: 4,
    type: 'warning',
    title: 'Prazo próximo',
    message: 'O projeto "Dashboard Analytics" está próximo do prazo',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: true,
  },
];

// GET /api/notifications - Get all notifications for current user
router.get('/', (req, res) => {
  const unreadCount = notifications.filter(n => !n.read).length;
  res.json({
    notifications: notifications.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
    unreadCount,
  });
});

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/:id/read', (req, res) => {
  const notification = notifications.find(n => n.id === parseInt(req.params.id));
  if (notification) {
    notification.read = true;
    res.json(notification);
  } else {
    res.status(404).json({ error: 'Notification not found' });
  }
});

// PUT /api/notifications/read-all - Mark all notifications as read
router.put('/read-all', (req, res) => {
  notifications.forEach(n => n.read = true);
  res.json({ message: 'All notifications marked as read' });
});

// POST /api/notifications - Create new notification (for testing or system notifications)
router.post('/', (req, res) => {
  const { type, title, message, link } = req.body;
  
  const newNotification = {
    id: notifications.length + 1,
    type: type || 'info',
    title,
    message,
    timestamp: new Date().toISOString(),
    read: false,
    link,
  };
  
  notifications.unshift(newNotification);
  res.status(201).json(newNotification);
});

export default router;
