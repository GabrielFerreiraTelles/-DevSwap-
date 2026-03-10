import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Award, Star, Briefcase, Mail, Calendar, MapPin, Globe, Github, Linkedin, GraduationCap, Code, UserPlus, UserCheck, UserMinus, Heart, MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { User, Rating, Post } from '../types'

interface UserProfileProps {
  userId: number
  onClose: () => void
  isOwnProfile?: boolean // If true, don't show close button and allow editing
}

const UserProfile = ({ userId, onClose, isOwnProfile = false }: UserProfileProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [ratings, setRatings] = useState<Rating[]>([])
  const [loading, setLoading] = useState(true)
  const [relationshipStatus, setRelationshipStatus] = useState<any>(null)
  const [loadingStatus, setLoadingStatus] = useState(true)
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const navigate = useNavigate()
  const currentUserId = 1 // Mock current user ID

  useEffect(() => {
    fetchUser()
    if (!isOwnProfile) {
      fetchRelationshipStatus()
    }
  }, [userId, isOwnProfile])

  const fetchUser = async () => {
    try {
      const [userResponse, ratingsResponse, postsResponse] = await Promise.all([
        axios.get(`/api/users/${userId}`),
        axios.get(`/api/ratings/user/${userId}`),
        axios.get(`/api/social/posts/user/${userId}`),
      ])
      setUser(userResponse.data)
      setRatings(ratingsResponse.data.ratings || [])
      setUserPosts(postsResponse.data || [])
      setLoading(false)
    } catch (error) {
      console.error('Error fetching user:', error)
      setLoading(false)
    }
  }

  const fetchRelationshipStatus = async () => {
    try {
      const response = await axios.get(`/api/social/user/${userId}/status`)
      setRelationshipStatus(response.data)
      setLoadingStatus(false)
    } catch (error) {
      console.error('Error fetching relationship status:', error)
      setLoadingStatus(false)
    }
  }

  const handleFriendRequest = async () => {
    try {
      await axios.post('/api/social/friend-requests', { toUserId: userId })
      await fetchRelationshipStatus()
    } catch (error: any) {
      console.error('Error sending friend request:', error)
      alert(error.response?.data?.error || 'Erro ao enviar solicitação de amizade')
    }
  }

  const handleFollow = async () => {
    try {
      if (relationshipStatus?.isFollowing) {
        await axios.delete(`/api/social/follow/${userId}`)
      } else {
        await axios.post('/api/social/follow', { userId })
      }
      await fetchRelationshipStatus()
    } catch (error: any) {
      console.error('Error following/unfollowing:', error)
      alert(error.response?.data?.error || 'Erro ao seguir/deixar de seguir')
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={isOwnProfile ? undefined : onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-primary-dark border border-primary/[0.08] rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : user ? (
            <>
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-base font-semibold text-text">
                  {isOwnProfile ? 'Meu Perfil' : 'Perfil do Usuário'}
                </h2>
                {!isOwnProfile && (
                  <button
                    onClick={onClose}
                    className="text-text-secondary hover:text-text transition-colors"
                  >
                    <X size={24} />
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-3xl font-bold text-primary-dark overflow-hidden border-4 border-primary/30">
                    {user.avatar && user.avatar.startsWith('data:') ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : user.avatar && user.avatar.startsWith('http') ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to initials if image fails to load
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
                    <h3 className="text-base font-semibold text-text mb-2">{user.name}</h3>
                    <div className="flex items-center gap-4 text-text-secondary">
                      <div className="flex items-center gap-1">
                        <Star className="text-warning" size={16} />
                        <span className="font-semibold text-text">{user.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Briefcase size={16} />
                        <span>{user.projectsCompleted} projetos</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Badge */}
                <div className="bg-gradient-dark border border-primary/[0.08] rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Award className="text-warning" size={24} />
                    <div>
                      <p className="text-text font-semibold">{user.currentBadge}</p>
                      <p className="text-text-secondary text-sm">
                        {user.xp.toLocaleString()} XP • Próximo: {user.nextBadge}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                {user.bio && (
                  <div>
                    <h4 className="text-text font-semibold mb-2">Sobre</h4>
                    <p className="text-text-secondary">{user.bio}</p>
                  </div>
                )}

                {/* Skills */}
                {user.skills && user.skills.length > 0 && (
                  <div>
                    <h4 className="text-text font-semibold mb-3 flex items-center gap-2">
                      <Code size={18} />
                      Habilidades
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-primary/[0.06] border border-primary/[0.08] rounded-full text-sm text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Info */}
                {(user.yearsOfExperience || user.education || user.location) && (
                  <div className="space-y-2">
                    {user.yearsOfExperience && (
                      <div className="flex items-center gap-2 text-text-secondary">
                        <Calendar size={16} />
                        <span>{user.yearsOfExperience} anos de experiência</span>
                      </div>
                    )}
                    {user.education && (
                      <div className="flex items-center gap-2 text-text-secondary">
                        <GraduationCap size={16} />
                        <span>{user.education}</span>
                      </div>
                    )}
                    {user.location && (
                      <div className="flex items-center gap-2 text-text-secondary">
                        <MapPin size={16} />
                        <span>{user.location}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Social Links */}
                {(user.website || user.github || user.linkedin) && (
                  <div className="flex items-center gap-3">
                    {user.website && (
                      <a
                        href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-text-secondary hover:text-primary transition-colors"
                        title="Website"
                      >
                        <Globe size={20} />
                      </a>
                    )}
                    {user.github && (
                      <a
                        href={`https://github.com/${user.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-text-secondary hover:text-primary transition-colors"
                        title="GitHub"
                      >
                        <Github size={20} />
                      </a>
                    )}
                    {user.linkedin && (
                      <a
                        href={`https://linkedin.com/in/${user.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-text-secondary hover:text-primary transition-colors"
                        title="LinkedIn"
                      >
                        <Linkedin size={20} />
                      </a>
                    )}
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-surface/40 border border-primary/[0.06] rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-primary mb-1">{user.xp.toLocaleString()}</div>
                    <div className="text-text-secondary text-sm">XP Total</div>
                  </div>
                  <div className="bg-surface/40 border border-primary/[0.06] rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-warning mb-1">{user.rating}</div>
                    <div className="text-text-secondary text-sm">Avaliação</div>
                  </div>
                  <div className="bg-surface/40 border border-primary/[0.06] rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-success mb-1">{user.projectsCompleted}</div>
                    <div className="text-text-secondary text-sm">Projetos</div>
                  </div>
                </div>

                {/* Social Stats */}
                <div className="grid grid-cols-4 gap-4 pt-4 border-t border-primary/[0.08]">
                  <div className="text-center">
                    <div className="text-xl font-bold text-primary mb-1">{user.friendsCount || 0}</div>
                    <div className="text-text-secondary text-xs">Amigos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-primary mb-1">{user.followersCount || 0}</div>
                    <div className="text-text-secondary text-xs">Seguidores</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-primary mb-1">{user.followingCount || 0}</div>
                    <div className="text-text-secondary text-xs">Seguindo</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-primary mb-1">{userPosts.length}</div>
                    <div className="text-text-secondary text-xs">Publicações</div>
                  </div>
                </div>

                {/* User Posts */}
                {userPosts.length > 0 && (
                  <div className="pt-4 border-t border-primary/[0.08]">
                    <h4 className="text-text font-semibold mb-3 flex items-center gap-2">
                      <MessageSquare size={18} />
                      Publicações ({userPosts.length})
                    </h4>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {userPosts.slice(0, 3).map((post) => (
                        <div
                          key={post.id}
                          className="p-3 bg-surface/40 border border-primary/[0.04] rounded-lg"
                        >
                          <p className="text-text-secondary text-sm line-clamp-2">{post.content}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                            <span>{new Date(post.createdAt).toLocaleDateString('pt-BR')}</span>
                            <span>{post.likes} curtidas</span>
                            <span>{post.comments} comentários</span>
                          </div>
                        </div>
                      ))}
                      {userPosts.length > 3 && (
                        <p className="text-text-secondary text-xs text-center">
                          +{userPosts.length - 3} mais publicações
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {!isOwnProfile && (
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-primary/[0.08]">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        navigate(`/messages?userId=${userId}`)
                        onClose()
                      }}
                      className="flex-1 px-4 py-2 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Mail size={16} />
                      Mensagem
                    </motion.button>
                    
                    {relationshipStatus && (
                      <>
                        {!relationshipStatus.isFriend && relationshipStatus.friendRequestStatus !== 'pending' && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleFriendRequest}
                            className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] text-primary rounded-lg hover:bg-primary/[0.12] transition-all flex items-center gap-2"
                          >
                            <UserPlus size={16} />
                            Adicionar
                          </motion.button>
                        )}
                        
                        {relationshipStatus.friendRequestStatus === 'pending' && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled
                            className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] text-primary rounded-lg opacity-50 cursor-not-allowed flex items-center gap-2"
                          >
                            <UserCheck size={16} />
                            Pendente
                          </motion.button>
                        )}
                        
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleFollow}
                          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                            relationshipStatus.isFollowing
                              ? 'bg-danger/[0.06] border border-danger/[0.08] text-danger hover:bg-red-500/20'
                              : 'bg-primary/[0.06] border border-primary/[0.08] text-primary hover:bg-primary/[0.12]'
                          }`}
                        >
                          {relationshipStatus.isFollowing ? (
                            <>
                              <UserMinus size={16} />
                              Deixar de Seguir
                            </>
                          ) : (
                            <>
                              <Heart size={16} />
                              Seguir
                            </>
                          )}
                        </motion.button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-text-secondary">Usuário não encontrado</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default UserProfile
