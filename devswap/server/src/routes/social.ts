import { Router } from 'express';
import { Post, Comment, FriendRequest, Follow } from '../types/index.js';

const router = Router();

// Mock data
let posts: Post[] = [
  {
    id: 1,
    userId: 1,
    userName: 'João Silva',
    userAvatar: 'JS',
    content: 'Acabei de completar mais um projeto incrível! 🚀 Sistema de autenticação JWT totalmente funcional. #DevSwap #React #NodeJS',
    type: 'text',
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    likes: 12,
    comments: 3,
    shares: 2,
    likedBy: [2, 3],
    commentsList: [
      {
        id: 1,
        postId: 1,
        userId: 2,
        userName: 'Maria Santos',
        userAvatar: 'MS',
        content: 'Parabéns! Ficou muito bom! 👏',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
  },
  {
    id: 2,
    userId: 2,
    userName: 'Maria Santos',
    userAvatar: 'MS',
    content: 'Dica: Sempre validem seus tokens JWT no backend! Segurança em primeiro lugar 🔒',
    type: 'text',
    createdAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    likes: 8,
    comments: 1,
    shares: 0,
    likedBy: [1],
    commentsList: [],
  },
];

let friendRequests: FriendRequest[] = [
  {
    id: 1,
    fromUserId: 2,
    fromUserName: 'Maria Santos',
    fromUserAvatar: 'MS',
    toUserId: 1,
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
];

let follows: Follow[] = [
  {
    id: 1,
    followerId: 1,
    followingId: 2,
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
  },
  {
    id: 2,
    followerId: 3,
    followingId: 1,
    createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
  },
];

const currentUserId = 1; // Mock current user

// GET /api/social/posts - Get feed posts (from friends and followed users)
router.get('/posts', (req, res) => {
  // In a real app, filter by friends and followed users
  // For now, return all posts sorted by date
  const sortedPosts = [...posts].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(sortedPosts);
});

// GET /api/social/posts/user/:userId - Get posts from a specific user
router.get('/posts/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userPosts = posts.filter(p => p.userId === userId);
  res.json(userPosts);
});

// POST /api/social/posts - Create a new post
router.post('/posts', (req, res) => {
  const { content, images, attachments, poll, type } = req.body;
  
  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Post content is required' });
  }
  
  // Determine post type
  let postType: 'text' | 'image' | 'poll' | 'attachment' | 'mixed' = 'text';
  if (poll) {
    postType = 'poll';
  } else if (images && images.length > 0 && attachments && attachments.length > 0) {
    postType = 'mixed';
  } else if (images && images.length > 0) {
    postType = 'image';
  } else if (attachments && attachments.length > 0) {
    postType = 'attachment';
  }
  
  const newPost: Post = {
    id: posts.length + 1,
    userId: currentUserId,
    userName: 'João Silva', // Would come from auth
    userAvatar: 'JS',
    content: content.trim(),
    type: postType,
    images: images || [],
    attachments: attachments || [],
    poll: poll || undefined,
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: 0,
    shares: 0,
    likedBy: [],
    commentsList: [],
  };
  
  posts.unshift(newPost); // Add to beginning
  res.status(201).json(newPost);
});

// POST /api/social/posts/:id/like - Like/unlike a post
router.post('/posts/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const isLiked = post.likedBy.includes(currentUserId);
  
  if (isLiked) {
    post.likedBy = post.likedBy.filter(id => id !== currentUserId);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    post.likedBy.push(currentUserId);
    post.likes += 1;
  }
  
  res.json({ liked: !isLiked, likes: post.likes });
});

// POST /api/social/posts/:id/comment - Add a comment to a post
router.post('/posts/:id/comment', (req, res) => {
  const postId = parseInt(req.params.id);
  const { content } = req.body;
  
  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Comment content is required' });
  }
  
  const post = posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const newComment: Comment = {
    id: (post.commentsList?.length || 0) + 1,
    postId,
    userId: currentUserId,
    userName: 'João Silva', // Would come from auth
    userAvatar: 'JS',
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  
  if (!post.commentsList) {
    post.commentsList = [];
  }
  post.commentsList.push(newComment);
  post.comments += 1;
  
  res.status(201).json(newComment);
});

// POST /api/social/posts/:id/share - Share a post
router.post('/posts/:id/share', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.shares += 1;
  res.json({ shares: post.shares });
});

// GET /api/social/friends - Get friends list
router.get('/friends', (req, res) => {
  const friends = friendRequests
    .filter(fr => 
      (fr.fromUserId === currentUserId || fr.toUserId === currentUserId) && 
      fr.status === 'accepted'
    )
    .map(fr => ({
      id: fr.fromUserId === currentUserId ? fr.toUserId : fr.fromUserId,
      name: fr.fromUserId === currentUserId ? 'Friend' : fr.fromUserName,
    }));
  
  res.json(friends);
});

// GET /api/social/friend-requests - Get pending friend requests
router.get('/friend-requests', (req, res) => {
  const pending = friendRequests.filter(
    fr => fr.toUserId === currentUserId && fr.status === 'pending'
  );
  res.json(pending);
});

// POST /api/social/friend-requests - Send a friend request
router.post('/friend-requests', (req, res) => {
  const { toUserId } = req.body;
  
  if (!toUserId || toUserId === currentUserId) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }
  
  // Check if request already exists
  const existing = friendRequests.find(
    fr => 
      (fr.fromUserId === currentUserId && fr.toUserId === toUserId) ||
      (fr.fromUserId === toUserId && fr.toUserId === currentUserId)
  );
  
  if (existing) {
    return res.status(400).json({ error: 'Friend request already exists' });
  }
  
  const newRequest: FriendRequest = {
    id: friendRequests.length + 1,
    fromUserId: currentUserId,
    fromUserName: 'João Silva', // Would come from auth
    fromUserAvatar: 'JS',
    toUserId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  
  friendRequests.push(newRequest);
  res.status(201).json(newRequest);
});

// PUT /api/social/friend-requests/:id - Accept/reject friend request
router.put('/friend-requests/:id', (req, res) => {
  const requestId = parseInt(req.params.id);
  const { status } = req.body;
  
  const request = friendRequests.find(fr => fr.id === requestId);
  if (!request) {
    return res.status(404).json({ error: 'Friend request not found' });
  }
  
  if (request.toUserId !== currentUserId) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  request.status = status; // 'accepted' or 'rejected'
  res.json(request);
});

// GET /api/social/followers - Get followers list
router.get('/followers', (req, res) => {
  const userId = parseInt(req.query.userId as string) || currentUserId;
  const userFollowers = follows.filter(f => f.followingId === userId);
  res.json(userFollowers);
});

// GET /api/social/following - Get following list
router.get('/following', (req, res) => {
  const userId = parseInt(req.query.userId as string) || currentUserId;
  const userFollowing = follows.filter(f => f.followerId === userId);
  res.json(userFollowing);
});

// POST /api/social/follow - Follow a user
router.post('/follow', (req, res) => {
  const { userId } = req.body;
  
  if (!userId || userId === currentUserId) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }
  
  // Check if already following
  const existing = follows.find(
    f => f.followerId === currentUserId && f.followingId === userId
  );
  
  if (existing) {
    return res.status(400).json({ error: 'Already following this user' });
  }
  
  const newFollow: Follow = {
    id: follows.length + 1,
    followerId: currentUserId,
    followingId: userId,
    createdAt: new Date().toISOString(),
  };
  
  follows.push(newFollow);
  res.status(201).json(newFollow);
});

// DELETE /api/social/follow/:userId - Unfollow a user
router.delete('/follow/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const followIndex = follows.findIndex(
    f => f.followerId === currentUserId && f.followingId === userId
  );
  
  if (followIndex === -1) {
    return res.status(404).json({ error: 'Not following this user' });
  }
  
  follows.splice(followIndex, 1);
  res.json({ message: 'Unfollowed successfully' });
});

// GET /api/social/user/:userId/status - Get relationship status with a user
router.get('/user/:userId/status', (req, res) => {
  const userId = parseInt(req.params.userId);
  
  const friendRequest = friendRequests.find(
    fr => 
      ((fr.fromUserId === currentUserId && fr.toUserId === userId) ||
       (fr.fromUserId === userId && fr.toUserId === currentUserId)) &&
      fr.status === 'accepted'
  );
  
  const pendingRequest = friendRequests.find(
    fr => 
      (fr.fromUserId === currentUserId && fr.toUserId === userId) ||
      (fr.fromUserId === userId && fr.toUserId === currentUserId)
  );
  
  const isFollowing = follows.some(
    f => f.followerId === currentUserId && f.followingId === userId
  );
  
  res.json({
    isFriend: !!friendRequest,
    friendRequestStatus: pendingRequest?.status,
    isFollowing,
    friendRequestId: pendingRequest?.id,
  });
});

export default router;
