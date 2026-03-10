export interface Milestone {
  id: number;
  name: string;
  description: string;
  percentage: number; // 25, 50, 75, 100
  amount: number; // Calculated based on budget percentage
  status: 'pending' | 'in-progress' | 'completed' | 'approved';
  deadline: number; // Deadline in days for this milestone
  dueDate?: string; // Calculated due date based on deadline
}

export interface ProjectAttachment {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  budget: number;
  originalBudget?: number; // Budget before urgent markup
  tags: string[];
  technologies: string[];
  createdAt: string;
  status: 'open' | 'in-progress' | 'completed' | 'cancelled';
  ownerId: number;
  deadline: number;
  candidates?: Candidate[];
  selectedCandidateId?: number;
  urgent?: boolean; // If true, project gets 10% markup and higher visibility
  milestones?: Milestone[]; // Payment milestones (25%, 50%, 75%, 100%)
  attachments?: ProjectAttachment[]; // Project files/documents
  priority?: number; // Higher priority for urgent projects (for sorting)
}

export interface Candidate {
  id: number;
  userId: number;
  projectId: number;
  appliedAt: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string; // Password field for authentication
  xp: number;
  currentBadge: string; // Deprecated, use activeBadges instead
  nextBadge: string;
  xpForNextBadge: number;
  projectsCompleted: number;
  rating: number;
  avatar?: string;
  bio?: string;
  skills?: string[];
  yearsOfExperience?: number;
  education?: string;
  portfolioProjects?: number[]; // IDs of completed projects to showcase
  location?: string;
  website?: string;
  github?: string;
  linkedin?: string;
  activeBadges?: string[]; // Array of badge IDs that are currently active/displayed
  unlockedBadges?: string[]; // Array of badge IDs that user has unlocked
  warnings?: number; // Number of warnings received
  friendsCount?: number;
  followersCount?: number;
  followingCount?: number;
  createdAt?: string; // Account creation date
}

export interface Conversation {
  id: number;
  projectId: number;
  projectTitle: string;
  participant1Id: number;
  participant2Id: number;
  createdAt: string;
  lastMessageAt: string;
  lastMessage?: string;
  unreadCount?: number;
  proposalAccepted?: boolean;
  proposalAcceptedAt?: string;
  deadline?: number; // days
  timerStartedAt?: string; // when dev accepted the proposal
}

export interface Attachment {
  id: number;
  messageId: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: string;
  attachments?: Attachment[];
}

export interface Badge {
  name: string;
  xp: number;
  description: string;
}
