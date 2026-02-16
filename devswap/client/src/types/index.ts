export interface Milestone {
  id: number
  name: string
  description: string
  percentage: number // 25, 50, 75, 100
  amount: number // Calculated based on budget percentage
  status?: 'pending' | 'in-progress' | 'completed' | 'approved'
  deadline: number // Deadline in days for this milestone
  dueDate?: string // Calculated due date based on deadline
}

export interface ProjectAttachment {
  id: number
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  uploadedAt?: string
}

export interface Project {
  id: number
  title: string
  description: string
  budget: number
  originalBudget?: number // Budget before urgent markup
  tags: string[]
  technologies: string[]
  createdAt: string
  status: 'open' | 'in-progress' | 'completed' | 'cancelled'
  ownerId: number
  deadline: number
  candidates?: Candidate[]
  selectedCandidateId?: number
  urgent?: boolean // If true, project gets 10% markup and higher visibility
  milestones?: Milestone[] // Payment milestones (25%, 50%, 75%, 100%)
  attachments?: ProjectAttachment[] // Project files/documents
  priority?: number // Higher priority for urgent projects (for sorting)
}

export interface Candidate {
  id: number
  userId: number
  projectId: number
  appliedAt: string
  status: 'pending' | 'accepted' | 'rejected'
  message?: string
}

export interface User {
  id: number
  name: string
  email: string
  xp: number
  currentBadge: string // Deprecated, use activeBadges instead
  nextBadge: string
  xpForNextBadge: number
  projectsCompleted: number
  rating: number
  avatar?: string
  bio?: string
  skills?: string[]
  yearsOfExperience?: number
  education?: string
  portfolioProjects?: number[] // IDs of completed projects to showcase
  location?: string
  website?: string
  github?: string
  linkedin?: string
  activeBadges?: string[] // Array of badge IDs that are currently active/displayed
  unlockedBadges?: string[] // Array of badge IDs that the user has unlocked
  warnings?: number // Number of warnings received
  friendsCount?: number
  followersCount?: number
  followingCount?: number
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string // Icon name or emoji
  color: string // Gradient colors
  requirements: {
    xp?: number
    projectsCompleted?: number
    rating?: number
    warnings?: number // Max warnings allowed
    special?: string // Special requirement description
  }
  unlocked: boolean
}

export interface Attachment {
  id: number
  messageId: number
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  uploadedAt: string
}

export interface Message {
  id: number
  conversationId: number
  senderId: number
  receiverId: number
  content: string
  timestamp: string
  attachments?: Attachment[]
}

export interface Conversation {
  id: number
  projectId: number
  projectTitle: string
  participant1Id: number
  participant2Id: number
  createdAt: string
  lastMessageAt: string
  lastMessage?: string
  unreadCount?: number
}

export interface Rating {
  id: number
  projectId: number
  projectTitle: string
  raterId: number // User who gave the rating
  raterName: string
  ratedUserId: number // User who received the rating
  rating: number // 0 to 5
  comment?: string
  createdAt: string
}

export interface PollOption {
  id: number
  text: string
  votes: number
  votedBy: number[] // User IDs who voted for this option
}

export interface Poll {
  id: number
  question: string
  options: PollOption[]
  expiresAt?: string // Optional expiration date
  allowMultiple?: boolean
}

export interface Post {
  id: number
  userId: number
  userName: string
  userAvatar?: string
  content: string
  type: 'text' | 'image' | 'poll' | 'attachment' | 'mixed'
  images?: string[] // Array of image URLs or base64
  attachments?: {
    id: number
    name: string
    url: string
    type: string
    size: number
  }[]
  poll?: Poll
  createdAt: string
  likes: number
  comments: number
  shares: number
  likedBy: number[] // User IDs who liked
  commentsList?: Comment[]
}

export interface Comment {
  id: number
  postId: number
  userId: number
  userName: string
  userAvatar?: string
  content: string
  createdAt: string
}

export interface FriendRequest {
  id: number
  fromUserId: number
  fromUserName: string
  fromUserAvatar?: string
  toUserId: number
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
}

export interface Follow {
  id: number
  followerId: number
  followingId: number
  createdAt: string
}
