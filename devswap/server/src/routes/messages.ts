import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();

// GET /api/messages/conversations - Get all conversations for current user
router.get('/conversations', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const currentUserId = user.id;
    
    const userConversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1Id: currentUserId },
          { participant2Id: currentUserId }
        ]
      },
      orderBy: { lastMessageAt: 'desc' }
    });
    const formattedConversations = userConversations.map((conv: any) => {
      const isParticipant1 = conv.participant1Id === currentUserId;
      const otherUser = isParticipant1 ? conv.participant2 : conv.participant1;
      const isCandidate = conv.participant2Id === currentUserId; // participant2 is always the candidate
      
      return {
        id: conv.id,
        projectId: conv.projectId,
        projectTitle: conv.projectTitle,
        otherUserId: otherUser.id,
        otherUserName: otherUser.name,
        otherUserAvatar: otherUser.avatar,
        lastMessage: conv.lastMessage || '',
        timestamp: conv.lastMessageAt,
        unread: conv.unreadCount || 0,
        proposalAccepted: conv.proposalAccepted || false,
        deadline: conv.deadline,
        timerStartedAt: conv.timerStartedAt,
        isCandidate,
      };
    });
    
    res.json(formattedConversations);
  } catch (error) {
    console.error('❌ Error fetching conversations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/messages/:conversationId - Get messages for a conversation
router.get('/:conversationId', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const conversationId = parseInt(req.params.conversationId);
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId }
    });
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Authorization check
    if (conversation.participant1Id !== user.id && conversation.participant2Id !== user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    // Mark conversation as read when messages are fetched
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { unreadCount: 0 }
    });
    
    const conversationMessages = await prisma.message.findMany({
      where: { conversationId },
      include: { attachments: true },
      orderBy: { timestamp: 'asc' }
    });
    
    res.json(conversationMessages);
  } catch (error) {
    console.error('❌ Error fetching messages:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/messages/:conversationId/read - Mark conversation as read
router.put('/:conversationId/read', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const conversationId = parseInt(req.params.conversationId);
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
    
    if (!user || !conversation) return res.status(404).json({ error: 'Not found' });
    if (conversation.participant1Id !== user.id && conversation.participant2Id !== user.id) {
       return res.status(403).json({ error: 'Forbidden' });
    }
    
    const updatedConversation = await prisma.conversation.update({
      where: { id: conversationId },
      data: { unreadCount: 0 }
    });
    
    res.json({ message: 'Conversation marked as read', conversation: updatedConversation });
  } catch (error) {
    console.error('❌ Error marking as read:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/messages - Send a message
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const { conversationId, receiverId, content, attachments } = req.body;
    
    const sender = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!sender) return res.status(404).json({ error: 'User not found' });
    
    if (!content && (!attachments || attachments.length === 0)) {
      return res.status(400).json({ error: 'Message content or attachments are required' });
    }
    
    // Create new message
    const newMessage = await prisma.message.create({
      data: {
        conversationId,
        senderId: sender.id,
        receiverId,
        content: content || '',
        attachments: {
          create: attachments || []
        }
      },
      include: { attachments: true }
    });
    
    // Update conversation last message
    const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (conversation) {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: {
          lastMessageAt: newMessage.timestamp,
          lastMessage: content || 'Anexo enviado',
          // if sender is participant1, participant2 gets unread, vice-versa
          unreadCount: (conversation.participant1Id === sender.id || conversation.participant2Id === sender.id)
                       ? { increment: 1 } 
                       : undefined
        }
      });
    }
    
    res.status(201).json(newMessage);
  } catch (error) {
    console.error('❌ Error sending message:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/messages/create-conversation - Create conversation when accepting candidate
router.post('/create-conversation', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const { projectId, projectTitle, candidateId, deadline } = req.body;
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const currentUserId = user.id;

    // Check if conversation already exists
    const existing = await prisma.conversation.findFirst({
      where: {
        projectId,
        OR: [
          { participant1Id: currentUserId, participant2Id: candidateId },
          { participant1Id: candidateId, participant2Id: currentUserId }
        ]
      }
    });
    
    if (existing) {
      return res.json(existing);
    }
    
    const newConversation = await prisma.conversation.create({
      data: {
        projectId,
        projectTitle,
        participant1Id: currentUserId,
        participant2Id: candidateId,
        lastMessage: 'Conversa iniciada',
        deadline: deadline || 7,
      }
    });
    
    // Create initial proposal message
    const proposalMessage = await prisma.message.create({
      data: {
        conversationId: newConversation.id,
        senderId: currentUserId,
        receiverId: newConversation.participant2Id,
        content: `Olá! Sua participação no projeto "${projectTitle}" foi aceita. Por favor, confirme sua aceitação para iniciarmos o cronômetro do prazo de ${deadline || 7} dias.`,
      }
    });
    
    res.status(201).json(newConversation);
  } catch (error) {
    console.error('❌ Error creating conversation:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/messages/:conversationId/accept-proposal - Dev accepts the proposal (starts timer)
router.post('/:conversationId/accept-proposal', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const conversationId = parseInt(req.params.conversationId);
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
    
    if (!user || !conversation) return res.status(404).json({ error: 'Not found' });
    
    // Check if user is the candidate (participant2)
    if (conversation.participant2Id !== user.id) {
      return res.status(403).json({ error: 'Only the candidate can accept the proposal' });
    }
    
    if (conversation.proposalAccepted) {
      return res.status(400).json({ error: 'Proposal already accepted' });
    }
    
    const now = new Date();

    // Accept proposal and start timer
    const updatedConversation = await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        proposalAccepted: true,
        proposalAcceptedAt: now,
        timerStartedAt: now.toISOString(),
        lastMessage: `Proposta aceita! O cronômetro de ${conversation.deadline} dias foi iniciado. Vamos trabalhar juntos!`,
        lastMessageAt: now
      }
    });
    
    // Add confirmation message
    const confirmationMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: user.id,
        receiverId: conversation.participant1Id,
        content: updatedConversation.lastMessage!,
      }
    });
    
    res.json({ conversation: updatedConversation, message: confirmationMessage });
  } catch (error) {
    console.error('❌ Error accepting proposal:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Export function to create conversation from projects route
export const createConversationForProject = async (projectId: number, projectTitle: string, participant1Id: number, participant2Id: number) => {
  try {
    const existing = await prisma.conversation.findFirst({
      where: {
        projectId,
        OR: [
          { participant1Id, participant2Id },
          { participant1Id: participant2Id, participant2Id: participant1Id }
        ]
      }
    });
    
    if (existing) return existing;
    
    const newConversation = await prisma.conversation.create({
      data: {
        projectId,
        projectTitle,
        participant1Id,
        participant2Id,
        lastMessage: 'Conversa iniciada',
      }
    });
    
    await prisma.message.create({
      data: {
        conversationId: newConversation.id,
        senderId: participant1Id,
        receiverId: participant2Id,
        content: `Olá! Sua participação no projeto "${projectTitle}" foi aceita. Vamos começar!`,
      }
    });
    
    return newConversation;
  } catch (error) {
    console.error("❌ Error in internal createConversationForProject:", error);
    throw error;
  }
};

// POST /api/messages/upload - Upload attachment
router.post('/upload', authenticate, (req, res) => {
  // In a real app, this would handle file upload using multer and Google Cloud Storage / S3
  // For now, return mock attachment data
  const { fileName, fileType, fileSize } = req.body;
  
  const attachment = {
    fileName,
    fileUrl: `/uploads/${fileName}`, // Mock URL
    fileType,
    fileSize,
  };
  
  res.json(attachment);
});

export default router;
