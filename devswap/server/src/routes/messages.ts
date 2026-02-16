import { Router } from 'express';
import { Message, Conversation } from '../types/index.js';

const router = Router();

// Mock data
let conversations: Conversation[] = [
  {
    id: 1,
    projectId: 1,
    projectTitle: 'Sistema de Autenticação JWT',
    participant1Id: 1, // Project owner
    participant2Id: 2, // Accepted candidate
    createdAt: new Date('2024-01-15T10:00:00').toISOString(),
    lastMessageAt: new Date('2024-01-15T10:30:00').toISOString(),
    lastMessage: 'Preciso que o sistema suporte refresh tokens...',
    unreadCount: 0,
  },
  {
    id: 2,
    projectId: 2,
    projectTitle: 'API REST para E-commerce',
    participant1Id: 1,
    participant2Id: 3,
    createdAt: new Date('2024-01-14T15:00:00').toISOString(),
    lastMessageAt: new Date('2024-01-14T15:20:00').toISOString(),
    lastMessage: 'A entrega está quase pronta, só falta...',
    unreadCount: 1,
  },
];

let messages: Message[] = [
  {
    id: 1,
    conversationId: 1,
    senderId: 1,
    receiverId: 2,
    content: 'Olá! Sua participação no projeto foi aceita. Vamos começar!',
    timestamp: new Date('2024-01-15T10:00:00').toISOString(),
  },
  {
    id: 2,
    conversationId: 1,
    senderId: 2,
    receiverId: 1,
    content: 'Olá! Obrigado por me aceitar. Gostaria de discutir os detalhes do projeto.',
    timestamp: new Date('2024-01-15T10:15:00').toISOString(),
  },
  {
    id: 3,
    conversationId: 1,
    senderId: 1,
    receiverId: 2,
    content: 'Claro! Estou à disposição. Qual sua dúvida?',
    timestamp: new Date('2024-01-15T10:20:00').toISOString(),
  },
  {
    id: 4,
    conversationId: 1,
    senderId: 2,
    receiverId: 1,
    content: 'Preciso que o sistema suporte refresh tokens e tenha um mecanismo de logout seguro.',
    timestamp: new Date('2024-01-15T10:30:00').toISOString(),
  },
];

// Mock user names
const getUserName = (userId: number): string => {
  const userNames: { [key: number]: string } = {
    1: 'João Silva',
    2: 'Maria Santos',
    3: 'Pedro Oliveira',
  };
  return userNames[userId] || `User ${userId}`;
};

// GET /api/messages/conversations - Get all conversations for current user
router.get('/conversations', (req, res) => {
  const currentUserId = 1; // Mock current user ID
  
  const userConversations = conversations
    .filter(conv => conv.participant1Id === currentUserId || conv.participant2Id === currentUserId)
    .map(conv => {
      const otherUserId = conv.participant1Id === currentUserId ? conv.participant2Id : conv.participant1Id;
      const isCandidate = conv.participant2Id === currentUserId; // participant2 is always the candidate
      return {
        id: conv.id,
        projectId: conv.projectId,
        projectTitle: conv.projectTitle,
        otherUserId,
        otherUserName: getUserName(otherUserId),
        lastMessage: conv.lastMessage || '',
        timestamp: conv.lastMessageAt,
        unread: conv.unreadCount || 0,
        proposalAccepted: conv.proposalAccepted || false,
        deadline: conv.deadline,
        timerStartedAt: conv.timerStartedAt,
        isCandidate, // true if current user is the candidate (participant2)
      };
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  res.json(userConversations);
});

// GET /api/messages/:conversationId - Get messages for a conversation
router.get('/:conversationId', (req, res) => {
  const conversationId = parseInt(req.params.conversationId);
  const currentUserId = 1; // Mock current user ID
  
  const conversation = conversations.find(c => c.id === conversationId);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  // Mark conversation as read when messages are fetched
  conversation.unreadCount = 0;
  
  const conversationMessages = messages.filter(m => m.conversationId === conversationId);
  res.json(conversationMessages);
});

// PUT /api/messages/:conversationId/read - Mark conversation as read
router.put('/:conversationId/read', (req, res) => {
  const conversationId = parseInt(req.params.conversationId);
  const currentUserId = 1; // Mock current user ID
  
  const conversation = conversations.find(c => c.id === conversationId);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  conversation.unreadCount = 0;
  res.json({ message: 'Conversation marked as read', conversation });
});

// POST /api/messages - Send a message
router.post('/', (req, res) => {
  const { conversationId, receiverId, content, attachments } = req.body;
  const currentUserId = 1; // Mock current user
  
  if (!content && (!attachments || attachments.length === 0)) {
    return res.status(400).json({ error: 'Message content or attachments are required' });
  }
  
  const newMessage: Message = {
    id: messages.length + 1,
    conversationId: conversationId || 1,
    senderId: currentUserId,
    receiverId,
    content: content || '',
    timestamp: new Date().toISOString(),
    attachments: attachments || [],
  };
  
  messages.push(newMessage);
  
  // Update conversation last message
  const conversation = conversations.find(c => c.id === conversationId);
  if (conversation) {
    conversation.lastMessageAt = newMessage.timestamp;
    conversation.lastMessage = content || 'Anexo enviado';
    
    // Increment unread count for the receiver (if not the sender)
    if (receiverId !== currentUserId) {
      conversation.unreadCount = (conversation.unreadCount || 0) + 1;
    }
  }
  
  res.status(201).json(newMessage);
});

// POST /api/messages/create-conversation - Create conversation when accepting candidate
router.post('/create-conversation', (req, res) => {
  const { projectId, projectTitle, candidateId, deadline } = req.body;
  const currentUserId = 1; // Project owner
  
  // Check if conversation already exists
  const existing = conversations.find(
    c => c.projectId === projectId && 
    ((c.participant1Id === currentUserId && c.participant2Id === candidateId) ||
     (c.participant1Id === candidateId && c.participant2Id === currentUserId))
  );
  
  if (existing) {
    return res.json(existing);
  }
  
  const newConversation: Conversation = {
    id: conversations.length + 1,
    projectId,
    projectTitle,
    participant1Id: currentUserId,
    participant2Id: candidateId,
    createdAt: new Date().toISOString(),
    lastMessageAt: new Date().toISOString(),
    lastMessage: 'Conversa iniciada',
    unreadCount: 0,
    proposalAccepted: false,
    deadline: deadline || 7, // Default 7 days
  };
  
  conversations.push(newConversation);
  
  // Create initial proposal message
  const proposalMessage: Message = {
    id: messages.length + 1,
    conversationId: newConversation.id,
    senderId: currentUserId,
    receiverId: candidateId,
    content: `Olá! Sua participação no projeto "${projectTitle}" foi aceita. Por favor, confirme sua aceitação para iniciarmos o cronômetro do prazo de ${deadline || 7} dias.`,
    timestamp: new Date().toISOString(),
  };
  
  messages.push(proposalMessage);
  
  res.status(201).json(newConversation);
});

// POST /api/messages/:conversationId/accept-proposal - Dev accepts the proposal (starts timer)
router.post('/:conversationId/accept-proposal', (req, res) => {
  const conversationId = parseInt(req.params.conversationId);
  const currentUserId = 2; // Mock dev user ID (should be from auth)
  
  const conversation = conversations.find(c => c.id === conversationId);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  // Check if user is the candidate (participant2)
  if (conversation.participant2Id !== currentUserId) {
    return res.status(403).json({ error: 'Only the candidate can accept the proposal' });
  }
  
  if (conversation.proposalAccepted) {
    return res.status(400).json({ error: 'Proposal already accepted' });
  }
  
  // Accept proposal and start timer
  conversation.proposalAccepted = true;
  conversation.proposalAcceptedAt = new Date().toISOString();
  conversation.timerStartedAt = new Date().toISOString();
  
  // Add confirmation message
  const confirmationMessage: Message = {
    id: messages.length + 1,
    conversationId: conversation.id,
    senderId: currentUserId,
    receiverId: conversation.participant1Id,
    content: `Proposta aceita! O cronômetro de ${conversation.deadline} dias foi iniciado. Vamos trabalhar juntos!`,
    timestamp: new Date().toISOString(),
  };
  
  messages.push(confirmationMessage);
  conversation.lastMessage = confirmationMessage.content;
  conversation.lastMessageAt = confirmationMessage.timestamp;
  
  res.json({ conversation, message: confirmationMessage });
});

// Export function to create conversation from projects route
export const createConversationForProject = (projectId: number, projectTitle: string, candidateId: number) => {
  const currentUserId = 1;
  
  const existing = conversations.find(
    c => c.projectId === projectId && 
    ((c.participant1Id === currentUserId && c.participant2Id === candidateId) ||
     (c.participant1Id === candidateId && c.participant2Id === currentUserId))
  );
  
  if (existing) {
    return existing;
  }
  
  const newConversation: Conversation = {
    id: conversations.length + 1,
    projectId,
    projectTitle,
    participant1Id: currentUserId,
    participant2Id: candidateId,
    createdAt: new Date().toISOString(),
    lastMessageAt: new Date().toISOString(),
    lastMessage: 'Conversa iniciada',
    unreadCount: 0,
  };
  
  conversations.push(newConversation);
  
  const welcomeMessage: Message = {
    id: messages.length + 1,
    conversationId: newConversation.id,
    senderId: currentUserId,
    receiverId: candidateId,
    content: `Olá! Sua participação no projeto "${projectTitle}" foi aceita. Vamos começar!`,
    timestamp: new Date().toISOString(),
  };
  
  messages.push(welcomeMessage);
  
  return newConversation;
};

// POST /api/messages/upload - Upload attachment
router.post('/upload', (req, res) => {
  // In a real app, this would handle file upload using multer or similar
  // For now, return mock attachment data
  const { fileName, fileType, fileSize } = req.body;
  
  const attachment = {
    id: Date.now(),
    messageId: 0, // Will be set when message is created
    fileName,
    fileUrl: `/uploads/${fileName}`, // Mock URL
    fileType,
    fileSize,
    uploadedAt: new Date().toISOString(),
  };
  
  res.json(attachment);
});

export default router;
