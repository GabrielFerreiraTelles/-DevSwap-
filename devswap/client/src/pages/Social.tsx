import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Heart, MessageCircle, Share2, X, Send, Search, Filter, User, FileText, Image as ImageIcon, File, Download, BarChart3 } from 'lucide-react'
import axios from 'axios'
import { Post, Comment, User as UserType, PollOption } from '../types'
import UserProfile from '../components/UserProfile'
import CreatePostModal from '../components/CreatePostModal'

const Social = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [allPosts, setAllPosts] = useState<Post[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [showPostDetail, setShowPostDetail] = useState(false)
  const [commentContent, setCommentContent] = useState('')
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [viewingUserId, setViewingUserId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [searchType, setSearchType] = useState<'posts' | 'users'>('posts')
  const [showFilters, setShowFilters] = useState(false)
  const currentUserId = 1 // Mock current user ID

  useEffect(() => {
    fetchPosts()
    fetchUsers()
  }, [])

  useEffect(() => {
    filterContent()
  }, [search, searchType, allPosts, users])

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/api/social/posts')
      setAllPosts(response.data)
      setFilteredPosts(response.data)
      setPosts(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      // Fetch all users (in real app, this would be a search endpoint)
      const response = await axios.get('/api/users')
      setUsers(response.data || [])
      setFilteredUsers(response.data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const filterContent = () => {
    if (!search.trim()) {
      setFilteredPosts(allPosts)
      setFilteredUsers(users)
      return
    }

    const searchLower = search.toLowerCase()

    if (searchType === 'posts') {
      const filtered = allPosts.filter(
        (post) =>
          post.content.toLowerCase().includes(searchLower) ||
          post.userName.toLowerCase().includes(searchLower)
      )
      setFilteredPosts(filtered)
    } else {
      const filtered = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower) ||
          (user.bio && user.bio.toLowerCase().includes(searchLower)) ||
          (user.skills && user.skills.some(skill => skill.toLowerCase().includes(searchLower)))
      )
      setFilteredUsers(filtered)
    }
  }

  const handlePostCreated = () => {
    fetchPosts()
  }

  const handleLike = async (postId: number) => {
    try {
      const response = await axios.post(`/api/social/posts/${postId}/like`)
      setAllPosts(allPosts.map(p => 
        p.id === postId 
          ? { ...p, likes: response.data.likes, likedBy: response.data.liked ? [...p.likedBy, currentUserId] : p.likedBy.filter(id => id !== currentUserId) }
          : p
      ))
      setFilteredPosts(filteredPosts.map(p => 
        p.id === postId 
          ? { ...p, likes: response.data.likes, likedBy: response.data.liked ? [...p.likedBy, currentUserId] : p.likedBy.filter(id => id !== currentUserId) }
          : p
      ))
      if (selectedPost?.id === postId) {
        setSelectedPost({
          ...selectedPost,
          likes: response.data.likes,
          likedBy: response.data.liked ? [...selectedPost.likedBy, currentUserId] : selectedPost.likedBy.filter(id => id !== currentUserId)
        })
      }
    } catch (error) {
      console.error('Error liking post:', error)
    }
  }

  const handleComment = async (postId: number) => {
    if (!commentContent.trim()) return

    try {
      const response = await axios.post(`/api/social/posts/${postId}/comment`, {
        content: commentContent,
      })
      
      // Update all posts
      const updatedPosts = allPosts.map(p => 
        p.id === postId 
          ? { 
              ...p, 
              comments: p.comments + 1,
              commentsList: [...(p.commentsList || []), response.data]
            }
          : p
      )
      setAllPosts(updatedPosts)
      setFilteredPosts(updatedPosts.filter(p => 
        searchType === 'posts' && (!search || 
          p.content.toLowerCase().includes(search.toLowerCase()) ||
          p.userName.toLowerCase().includes(search.toLowerCase())
        )
      ))
      
      // Update selected post
      if (selectedPost?.id === postId) {
        setSelectedPost({
          ...selectedPost,
          comments: selectedPost.comments + 1,
          commentsList: [...(selectedPost.commentsList || []), response.data]
        })
      }
      
      setCommentContent('')
    } catch (error) {
      console.error('Error commenting:', error)
      alert('Erro ao comentar')
    }
  }

  const handleShare = async (postId: number) => {
    try {
      const response = await axios.post(`/api/social/posts/${postId}/share`)
      setAllPosts(allPosts.map(p => 
        p.id === postId ? { ...p, shares: response.data.shares } : p
      ))
      setFilteredPosts(filteredPosts.map(p => 
        p.id === postId ? { ...p, shares: response.data.shares } : p
      ))
      if (selectedPost?.id === postId) {
        setSelectedPost({ ...selectedPost, shares: response.data.shares })
      }
    } catch (error) {
      console.error('Error sharing post:', error)
    }
  }

  const handlePollVote = async (postId: number, optionId: number) => {
    try {
      const response = await axios.post(`/api/social/posts/${postId}/poll/vote`, {
        optionId,
      })
      
      // Update post with new vote counts
      const updatePost = (p: Post) => {
        if (p.id === postId && p.poll) {
          const updatedPoll = {
            ...p.poll,
            options: p.poll.options.map(opt => 
              opt.id === optionId 
                ? { ...opt, votes: response.data.votes, votedBy: response.data.voted ? [...opt.votedBy, currentUserId] : opt.votedBy.filter(id => id !== currentUserId) }
                : response.data.voted && !p.poll.allowMultiple
                  ? { ...opt, votedBy: opt.votedBy.filter(id => id !== currentUserId), votes: Math.max(0, opt.votes - (opt.votedBy.includes(currentUserId) ? 1 : 0)) }
                  : opt
            ),
          }
          return { ...p, poll: updatedPoll }
        }
        return p
      }
      
      setAllPosts(allPosts.map(updatePost))
      setFilteredPosts(filteredPosts.map(updatePost))
      if (selectedPost?.id === postId) {
        setSelectedPost(updatePost(selectedPost))
      }
    } catch (error) {
      console.error('Error voting in poll:', error)
      alert('Erro ao votar na enquete')
    }
  }

  const fetchPostDetails = async (postId: number) => {
    try {
      // Fetch full post with all comments
      const post = allPosts.find(p => p.id === postId)
      if (post) {
        setSelectedPost(post)
        setShowPostDetail(true)
      }
    } catch (error) {
      console.error('Error fetching post details:', error)
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Agora'
    if (diffMins < 60) return `${diffMins}m`
    if (diffHours < 24) return `${diffHours}h`
    if (diffDays < 7) return `${diffDays}d`
    return date.toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text mb-2">Social</h1>
          <p className="text-text-secondary">Conecte-se com outros desenvolvedores</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreatePost(true)}
          className="px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Nova Publicação
        </motion.button>
      </div>

      {/* Search and Filters */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-surface/40 border border-primary/[0.06] rounded-xl p-4 lg:p-6"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder={searchType === 'posts' ? 'Buscar publicações...' : 'Buscar usuários...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 transition-all"
            />
          </div>
          
          <div className="flex gap-2 lg:gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden px-4 py-3 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-text hover:bg-primary/[0.12] transition-all flex items-center gap-2"
            >
              <Filter size={18} />
              <span>Filtros</span>
            </motion.button>
            
            <div className={`${showFilters ? 'flex' : 'hidden'} lg:flex gap-2 lg:gap-4 flex-wrap`}>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSearchType('posts')}
                  className={`px-4 py-3 rounded-lg transition-all flex items-center gap-2 ${
                    searchType === 'posts'
                      ? 'bg-primary text-primary-dark'
                      : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
                  }`}
                >
                  <FileText size={18} />
                  <span>Publicações</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSearchType('users')}
                  className={`px-4 py-3 rounded-lg transition-all flex items-center gap-2 ${
                    searchType === 'users'
                      ? 'bg-primary text-primary-dark'
                      : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
                  }`}
                >
                  <User size={18} />
                  <span>Usuários</span>
                </motion.button>
              </div>

              {search && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSearch('')
                    setSearchType('posts')
                  }}
                  className="px-4 py-3 bg-warning/10 border border-warning/15 rounded-lg text-warning hover:bg-warning/15 transition-all flex items-center gap-2"
                >
                  <X size={16} />
                  <span>Limpar</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        onSuccess={handlePostCreated}
      />

      {/* Post Detail Modal */}
      <AnimatePresence>
        {showPostDetail && selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowPostDetail(false)
              setSelectedPost(null)
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-primary-dark border border-primary/[0.08] rounded-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold text-text">Publicação</h2>
                <button
                  onClick={() => {
                    setShowPostDetail(false)
                    setSelectedPost(null)
                  }}
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Post Header */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-primary/[0.08]">
                <div 
                  className="w-12 h-12 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-lg font-bold text-primary-dark cursor-pointer hover:scale-105 transition-transform overflow-hidden"
                  onClick={() => {
                    setViewingUserId(selectedPost.userId)
                    setShowUserProfile(true)
                  }}
                >
                  {selectedPost.userAvatar && (selectedPost.userAvatar.startsWith('data:') || selectedPost.userAvatar.startsWith('http')) ? (
                    <img
                      src={selectedPost.userAvatar}
                      alt={selectedPost.userName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        const parent = target.parentElement
                        if (parent) {
                          parent.innerHTML = selectedPost.userName.charAt(0)
                        }
                      }}
                    />
                  ) : (
                    <span>{selectedPost.userName.charAt(0)}</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 
                    className="font-bold text-text cursor-pointer hover:text-primary transition-colors"
                    onClick={() => {
                      setViewingUserId(selectedPost.userId)
                      setShowUserProfile(true)
                    }}
                  >
                    {selectedPost.userName}
                  </h3>
                  <p className="text-text-secondary text-sm">{formatTime(selectedPost.createdAt)}</p>
                </div>
              </div>

              {/* Post Content */}
              {selectedPost.content && (
                <p className="text-text mb-6 whitespace-pre-wrap">{selectedPost.content}</p>
              )}

              {/* Images */}
              {selectedPost.images && selectedPost.images.length > 0 && (
                <div className="mb-6">
                  <div className={`grid gap-2 ${
                    selectedPost.images.length === 1 ? 'grid-cols-1' :
                    selectedPost.images.length === 2 ? 'grid-cols-2' :
                    'grid-cols-2'
                  }`}>
                    {selectedPost.images.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt={`Post image ${index + 1}`}
                        className="w-full h-auto rounded-lg object-cover max-h-96"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Attachments */}
              {selectedPost.attachments && selectedPost.attachments.length > 0 && (
                <div className="mb-6 space-y-2">
                  {selectedPost.attachments.map((attachment) => (
                    <a
                      key={attachment.id}
                      href={attachment.url}
                      download={attachment.name}
                      className="flex items-center gap-3 p-3 bg-surface/40 border border-primary/[0.04] rounded-lg hover:bg-surface/60 transition-colors"
                    >
                      <File size={20} className="text-primary" />
                      <div className="flex-1">
                        <p className="text-text text-sm font-medium">{attachment.name}</p>
                        <p className="text-text-secondary text-xs">
                          {(attachment.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <Download size={18} className="text-text-secondary" />
                    </a>
                  ))}
                </div>
              )}

              {/* Poll */}
              {selectedPost.poll && (
                <div className="mb-6 p-4 bg-surface/40 border border-primary/[0.04] rounded-lg">
                  <h4 className="text-text font-semibold mb-4 flex items-center gap-2">
                    <BarChart3 size={18} />
                    {selectedPost.poll.question}
                  </h4>
                  <div className="space-y-2">
                    {selectedPost.poll.options.map((option) => {
                      const totalVotes = selectedPost.poll!.options.reduce((sum, opt) => sum + opt.votes, 0)
                      const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0
                      const hasVoted = option.votedBy.includes(currentUserId)
                      
                      return (
                        <motion.button
                          key={option.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handlePollVote(selectedPost.id, option.id)}
                          className={`w-full p-3 rounded-lg border transition-all text-left ${
                            hasVoted
                              ? 'bg-primary/20 border-primary/30'
                              : 'bg-surface/40 border-primary/[0.06] hover:border-primary/[0.08]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-text text-sm">{option.text}</span>
                            <span className="text-text-secondary text-xs">
                              {option.votes} voto{option.votes !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="h-2 bg-primary-dark rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              className="h-full bg-gradient-primary"
                            />
                          </div>
                          {percentage > 0 && (
                            <p className="text-text-secondary text-xs mt-1">{percentage.toFixed(1)}%</p>
                          )}
                        </motion.button>
                      )
                    })}
                  </div>
                  <p className="text-text-secondary text-xs mt-3">
                    Total de votos: {selectedPost.poll.options.reduce((sum, opt) => sum + opt.votes, 0)}
                  </p>
                </div>
              )}

              {/* Post Actions */}
              <div className="flex items-center gap-6 pb-4 border-b border-primary/[0.08]">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleLike(selectedPost.id)}
                  className={`flex items-center gap-2 transition-colors ${
                    selectedPost.likedBy.includes(currentUserId)
                      ? 'text-danger'
                      : 'text-text-secondary hover:text-danger'
                  }`}
                >
                  <Heart size={20} className={selectedPost.likedBy.includes(currentUserId) ? 'fill-current' : ''} />
                  <span>{selectedPost.likes}</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors"
                >
                  <MessageCircle size={20} />
                  <span>{selectedPost.comments}</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleShare(selectedPost.id)}
                  className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors"
                >
                  <Share2 size={20} />
                  <span>{selectedPost.shares}</span>
                </motion.button>
              </div>

              {/* Comments Section */}
              <div className="mt-6">
                <h3 className="text-lg font-bold text-text mb-4">Comentários ({selectedPost.comments})</h3>
                
                <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                  {selectedPost.commentsList && selectedPost.commentsList.length > 0 ? (
                    selectedPost.commentsList.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-3 p-3 bg-primary-dark/30 rounded-lg">
                        <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-sm font-bold text-primary-dark overflow-hidden flex-shrink-0">
                          {comment.userAvatar && (comment.userAvatar.startsWith('data:') || comment.userAvatar.startsWith('http')) ? (
                            <img
                              src={comment.userAvatar}
                              alt={comment.userName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                const parent = target.parentElement
                                if (parent) {
                                  parent.innerHTML = comment.userName.charAt(0)
                                }
                              }}
                            />
                          ) : (
                            <span>{comment.userName.charAt(0)}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-text text-sm">{comment.userName}</span>
                            <span className="text-text-secondary text-xs">{formatTime(comment.createdAt)}</span>
                          </div>
                          <p className="text-text-secondary text-sm">{comment.content}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-text-secondary text-sm text-center py-4">Nenhum comentário ainda. Seja o primeiro a comentar!</p>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleComment(selectedPost.id)}
                    placeholder="Escreva um comentário..."
                    className="flex-1 px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleComment(selectedPost.id)}
                    disabled={!commentContent.trim()}
                    className="px-4 py-3 bg-primary text-primary-dark rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Send size={18} />
                    <span>Enviar</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      {searchType === 'posts' ? (
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12 bg-surface/40 border border-primary/[0.06] rounded-xl">
              <p className="text-text-secondary">Nenhuma publicação encontrada</p>
              {search && <p className="text-text-secondary mt-2">Tente ajustar sua busca</p>}
            </div>
          ) : (
            filteredPosts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => fetchPostDetails(post.id)}
                className="bg-surface/40 border border-primary/[0.06] rounded-xl p-6 cursor-pointer hover:border-primary/20 transition-all"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-lg font-bold text-primary-dark cursor-pointer hover:scale-105 transition-transform overflow-hidden"
                      onClick={(e) => {
                        e.stopPropagation()
                        setViewingUserId(post.userId)
                        setShowUserProfile(true)
                      }}
                    >
                      {post.userAvatar && (post.userAvatar.startsWith('data:') || post.userAvatar.startsWith('http')) ? (
                        <img
                          src={post.userAvatar}
                          alt={post.userName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                            const parent = target.parentElement
                            if (parent) {
                              parent.innerHTML = post.userName.charAt(0)
                            }
                          }}
                        />
                      ) : (
                        <span>{post.userName.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <h3 
                        className="font-bold text-text cursor-pointer hover:text-primary transition-colors"
                        onClick={(e) => {
                          e.stopPropagation()
                          setViewingUserId(post.userId)
                          setShowUserProfile(true)
                        }}
                      >
                        {post.userName}
                      </h3>
                      <p className="text-text-secondary text-sm">{formatTime(post.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Post Content */}
                {post.content && (
                  <p className="text-text mb-4 whitespace-pre-wrap line-clamp-3">{post.content}</p>
                )}

                {/* Post Type Indicators */}
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  {post.type === 'image' && post.images && post.images.length > 0 && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <ImageIcon size={16} />
                      <span>{post.images.length} imagem{post.images.length > 1 ? 'ns' : ''}</span>
                    </div>
                  )}
                  {post.type === 'poll' && post.poll && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <BarChart3 size={16} />
                      <span>Enquete: {post.poll.question}</span>
                    </div>
                  )}
                  {post.type === 'attachment' && post.attachments && post.attachments.length > 0 && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <File size={16} />
                      <span>{post.attachments.length} anexo{post.attachments.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>

                {/* Image Preview */}
                {post.images && post.images.length > 0 && (
                  <div className="mb-4">
                    <img
                      src={post.images[0]}
                      alt="Post preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}

                {/* Post Actions */}
                <div className="flex items-center gap-6 pt-4 border-t border-primary/[0.05]">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Heart size={18} className={post.likedBy.includes(currentUserId) ? 'text-danger fill-current' : ''} />
                    <span className="text-sm">{post.likes}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <MessageCircle size={18} />
                    <span className="text-sm">{post.comments}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Share2 size={18} />
                    <span className="text-sm">{post.shares}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-surface/40 border border-primary/[0.06] rounded-xl">
              <p className="text-text-secondary">Nenhum usuário encontrado</p>
              {search && <p className="text-text-secondary mt-2">Tente ajustar sua busca</p>}
            </div>
          ) : (
            filteredUsers.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                onClick={() => {
                  setViewingUserId(user.id)
                  setShowUserProfile(true)
                }}
                className="bg-surface/40 border border-primary/[0.06] rounded-xl p-6 cursor-pointer hover:border-primary/20 transition-all"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-xl font-bold text-primary-dark overflow-hidden">
                    {user.avatar && (user.avatar.startsWith('data:') || user.avatar.startsWith('http')) ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.style.display = 'none'
                          const parent = target.parentElement
                          if (parent) {
                            parent.innerHTML = user.name.charAt(0)
                          }
                        }}
                      />
                    ) : (
                      <span>{user.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-text">{user.name}</h3>
                    <p className="text-text-secondary text-sm">{user.email}</p>
                  </div>
                </div>
                {user.bio && (
                  <p className="text-text-secondary text-sm line-clamp-2 mb-3">{user.bio}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-text-secondary">
                  <span>{user.projectsCompleted || 0} projetos</span>
                  <span>⭐ {user.rating || 0}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* User Profile Modal */}
      {showUserProfile && viewingUserId && (
        <UserProfile
          userId={viewingUserId}
          onClose={() => {
            setShowUserProfile(false)
            setViewingUserId(null)
          }}
        />
      )}
    </div>
  )
}

export default Social
