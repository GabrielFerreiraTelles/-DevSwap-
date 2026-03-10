import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../auth/middleware.js';

const router = Router();

// GET /api/social/posts - Get feed posts (from friends and followed users)
router.get('/posts', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // In a real app, filter by friends and followed users
    // For now, return all posts sorted by date
    const posts = await prisma.socialPost.findMany({
      include: {
        user: {
          select: { id: true, name: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    const formattedPosts = posts.map((post: any) => ({
      ...post,
      userName: post.user.name,
      userAvatar: post.user.avatar,
      images: post.images ? JSON.parse(post.images) : [],
      attachments: post.attachments ? JSON.parse(post.attachments) : [],
      poll: post.poll ? JSON.parse(post.poll) : undefined,
      likedBy: post.likedBy ? JSON.parse(post.likedBy) : [],
      commentsList: post.commentsList ? JSON.parse(post.commentsList) : [],
    }));
    
    res.json(formattedPosts);
  } catch (error) {
    console.error('❌ Error fetching posts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/social/posts/user/:userId - Get posts from a specific user
router.get('/posts/user/:userId', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const userPosts = await prisma.socialPost.findMany({
      where: { userId: Number(userId) },
      include: {
        user: { select: { id: true, name: true, avatar: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    const formattedPosts = userPosts.map((post: any) => ({
      ...post,
      userName: post.user.name,
      userAvatar: post.user.avatar,
      images: post.images ? JSON.parse(post.images) : [],
      attachments: post.attachments ? JSON.parse(post.attachments) : [],
      poll: post.poll ? JSON.parse(post.poll) : undefined,
      likedBy: post.likedBy ? JSON.parse(post.likedBy) : [],
      commentsList: post.commentsList ? JSON.parse(post.commentsList) : [],
    }));
    
    res.json(formattedPosts);
  } catch (error) {
    console.error('❌ Error fetching user posts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/social/posts - Create a new post
router.post('/posts', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const { content, images, attachments, poll } = req.body;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Post content is required' });
    }
    
    // Determine post type
    let postType = 'text';
    if (poll) postType = 'poll';
    else if (images && images.length > 0 && attachments && attachments.length > 0) postType = 'mixed';
    else if (images && images.length > 0) postType = 'image';
    else if (attachments && attachments.length > 0) postType = 'attachment';
    
    const newPost = await prisma.socialPost.create({
      data: {
        userId: user.id,
        content: content.trim(),
        type: postType,
        images: images ? JSON.stringify(images) : undefined,
        attachments: attachments ? JSON.stringify(attachments) : undefined,
        poll: poll ? JSON.stringify(poll) : undefined,
      },
      include: {
        user: { select: { name: true, avatar: true } }
      }
    });

    const formattedPost = {
      ...newPost,
      userName: newPost.user.name,
      userAvatar: newPost.user.avatar,
      images: newPost.images ? JSON.parse(newPost.images) : [],
      attachments: newPost.attachments ? JSON.parse(newPost.attachments) : [],
      poll: newPost.poll ? JSON.parse(newPost.poll) : undefined,
      likedBy: newPost.likedBy ? JSON.parse(newPost.likedBy) : [],
      commentsList: newPost.commentsList ? JSON.parse(newPost.commentsList) : [],
    };

    res.status(201).json(formattedPost);
  } catch (error) {
    console.error('❌ Error creating post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/social/posts/:id/like - Like/unlike a post
router.post('/posts/:id/like', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const postId = parseInt(req.params.id);
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const post = await prisma.socialPost.findUnique({ where: { id: Number(postId) } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const likedBy = post.likedBy ? JSON.parse(post.likedBy) : [];
    const hasLiked = likedBy.includes(user.id);
    
    let updatedLikedBy = [...likedBy];
    let likesChange = 0;

    if (hasLiked) {
      updatedLikedBy = updatedLikedBy.filter((id: number) => id !== user.id);
      likesChange = -1;
    } else {
      updatedLikedBy.push(user.id);
      likesChange = 1;
    }

    const updatedPost = await prisma.socialPost.update({
      where: { id: Number(postId) },
      data: {
        likes: { increment: likesChange },
        likedBy: JSON.stringify(updatedLikedBy)
      }
    });
    
    res.json({ liked: !hasLiked, likes: updatedPost.likes });
  } catch (error) {
    console.error('❌ Error liking post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/social/posts/:id/comment - Add a comment to a post
router.post('/posts/:id/comment', authenticate, async (req: AuthRequest, res) => {
  try {
    const firebaseUid = req.user.uid;
    const postId = parseInt(req.params.id);
    const { content } = req.body;
    
    const user = await prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment content is required' });
    }
    
    const post = await prisma.socialPost.findUnique({ where: { id: Number(postId) } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const newCommentObj = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar || '',
      content: content.trim(),
      timestamp: new Date().toISOString()
    };

    const currentComments = post.commentsList ? JSON.parse(post.commentsList) : [];
    const updatedCommentsList = [...currentComments, newCommentObj];

    const updatedPost = await prisma.socialPost.update({
      where: { id: Number(postId) },
      data: {
        comments: { increment: 1 },
        commentsList: JSON.stringify(updatedCommentsList)
      }
    });
    
    res.status(201).json(newCommentObj);
  } catch (error) {
    console.error('❌ Error adding comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/social/posts/:id/share - Share a post
router.post('/posts/:id/share', authenticate, async (req: AuthRequest, res) => {
  try {
    const postId = parseInt(req.params.id);
    
    const updatedPost = await prisma.socialPost.update({
      where: { id: Number(postId) },
      data: {
        shares: { increment: 1 }
      }
    });

    res.json({ shares: updatedPost.shares });
  } catch (error) {
    console.error('❌ Error sharing post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/social/friends - Get friends list
router.get('/friends', authenticate, async (req: AuthRequest, res) => {
  // Simplificação: retornando vazio até modelo FriendRequest ser feito no prisma.
  // Pode ser adaptado dependendo das models exatas.
  res.json([]);
});

// GET /api/social/followers - Get followers list
router.get('/followers', authenticate, async (req: AuthRequest, res) => {
  res.json([]);
});

// GET /api/social/following - Get following list
router.get('/following', authenticate, async (req: AuthRequest, res) => {
  res.json([]);
});

export default router;
