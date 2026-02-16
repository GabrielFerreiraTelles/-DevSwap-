import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, LogOut, Edit, Award, Star, Briefcase, Code, MapPin, Globe, Github, Linkedin, GraduationCap, Calendar } from 'lucide-react'
import axios from 'axios'
import EditProfileModal from './EditProfileModal'
import UserProfile from './UserProfile'
import { Rating } from '../types'

interface UserMenuProps {
  isOpen: boolean
  onClose: () => void
}

interface UserData {
  id: number
  name: string
  email: string
  xp: number
  currentBadge: string
  nextBadge: string
  xpForNextBadge: number
  rating: number
  projectsCompleted: number
  avatar?: string
  bio?: string
  skills?: string[]
  yearsOfExperience?: number
  education?: string
  portfolioProjects?: number[]
  location?: string
  website?: string
  github?: string
  linkedin?: string
}

const BADGES = [
  { name: 'Iniciante', xp: 0, description: 'O Selo de Potencial', color: 'from-blue-500 to-cyan-500' },
  { name: 'Promessa', xp: 1000, description: '5 projetos entregues com avaliação acima de 4.5 estrelas', color: 'from-green-500 to-emerald-500' },
  { name: 'Sabe o que faz', xp: 2000, description: '20 projetos entregues', color: 'from-purple-500 to-pink-500' },
  { name: 'Lobo Solitário', xp: 5000, description: '50 projetos entregues + 0 advertências nos últimos 6 meses', color: 'from-yellow-500 to-orange-500' },
]

const UserMenu = ({ isOpen, onClose }: UserMenuProps) => {
  const [user, setUser] = useState<UserData | null>(null)
  const [ratings, setRatings] = useState<Rating[]>([])
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [viewingUserId, setViewingUserId] = useState<number | null>(null)

  useEffect(() => {
    if (isOpen) {
      fetchUser()
    }
  }, [isOpen])

  const fetchUser = async () => {
    try {
      const [userResponse, ratingsResponse] = await Promise.all([
        axios.get('/api/users/me'),
        axios.get(`/api/ratings/user/${1}`), // Current user ID
      ])
      setUser(userResponse.data)
      setRatings(ratingsResponse.data.ratings || [])
      setLoading(false)
    } catch (error) {
      console.error('Error fetching user:', error)
      setLoading(false)
    }
  }

  const handleSave = () => {
    fetchUser() // Refresh user data after saving
  }

  const handleViewProfile = () => {
    // Open own profile using UserProfile component
    setShowOwnProfile(true)
  }

  const getCurrentBadgeIndex = () => {
    if (!user) return 0
    return BADGES.findIndex(b => b.name === user.currentBadge) || 0
  }

  const progress = user ? ((user.xp / user.xpForNextBadge) * 100).toFixed(0) : '0'
  const xpNeeded = user ? user.xpForNextBadge - user.xp : 0

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: 'spring', duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl bg-primary-dark border border-primary/20 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col pointer-events-auto"
              >
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                  </div>
                ) : user ? (
                  <div className="overflow-y-auto">
                    {/* User Header */}
                    <div className="p-8 bg-gradient-to-br from-primary-dark via-primary-dark to-primary-dark/80 border-b border-primary/20 relative">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setShowEditModal(true)}
                        className="absolute top-4 right-4 p-2 bg-primary/10 border border-primary/20 rounded-lg text-primary hover:bg-primary/20 transition-colors"
                        title="Editar perfil"
                      >
                        <Edit size={18} />
                      </motion.button>
                      
                      <div className="flex flex-col items-center text-center gap-4">
                        <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center text-3xl font-bold text-primary-dark ring-4 ring-primary/30 shadow-lg overflow-hidden">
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
                        <div className="flex-1 min-w-0 w-full">
                          <h3 className="text-2xl font-bold text-text mb-1">{user.name}</h3>
                          <p className="text-text-secondary text-sm mb-3">{user.email}</p>
                          <div className="flex items-center justify-center gap-3 flex-wrap">
                            <span className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-sm text-primary font-medium">
                              {user.currentBadge}
                            </span>
                            <span className="text-text-secondary text-sm flex items-center gap-1">
                              <Star size={16} className="text-yellow-400" />
                              {user.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="p-6 border-b border-primary/20 grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary mb-1">{user.xp.toLocaleString()}</div>
                        <div className="text-xs text-text-secondary">XP</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent mb-1">{user.rating.toFixed(1)}</div>
                        <div className="text-xs text-text-secondary">Avaliação</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-success mb-1">{user.projectsCompleted}</div>
                        <div className="text-xs text-text-secondary">Projetos</div>
                      </div>
                    </div>

                    {/* Profile Info */}
                    {(user.bio || user.skills || user.location || user.yearsOfExperience || user.education) && (
                      <div className="p-6 border-b border-primary/20 space-y-4">
                        {user.bio && (
                          <div>
                            <p className="text-text-secondary text-sm leading-relaxed">{user.bio}</p>
                          </div>
                        )}
                        
                        {user.skills && user.skills.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2">
                              <Code size={16} />
                              Habilidades
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {user.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs text-primary"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 text-sm">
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

                        {/* Social Links */}
                        {(user.website || user.github || user.linkedin) && (
                          <div className="flex items-center gap-3 pt-2">
                            {user.website && (
                              <a
                                href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-text-secondary hover:text-primary transition-colors"
                                title="Website"
                              >
                                <Globe size={18} />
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
                                <Github size={18} />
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
                                <Linkedin size={18} />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Badge & XP Section - Simplified */}
                    <div className="p-6 border-b border-primary/20">
                      <h4 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                        <Award size={20} />
                        Badge Atual
                      </h4>
                      
                      {/* Current Badge */}
                      <div className="mb-4">
                        <div className="flex items-center gap-3 mb-4">
                          <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${BADGES[getCurrentBadgeIndex()]?.color || 'from-primary to-primary'} flex items-center justify-center text-xl font-bold text-white shadow-lg`}>
                            <Award size={20} />
                          </div>
                          <div className="flex-1">
                            <h5 className="text-lg font-bold text-text">{user.currentBadge}</h5>
                            <p className="text-text-secondary text-sm">
                              {BADGES[getCurrentBadgeIndex()]?.description || 'Badge atual'}
                            </p>
                          </div>
                        </div>
                        
                        {/* XP Progress */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-text-secondary">
                              <span className="text-primary font-semibold">{user.xp.toLocaleString()}</span> XP
                            </span>
                            <span className="text-text-secondary">
                              Faltam <span className="text-accent font-semibold">{xpNeeded.toLocaleString()}</span> XP para {user.nextBadge}
                            </span>
                          </div>
                          <div className="h-3 bg-primary-dark rounded-full overflow-hidden border border-primary/20">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 1, ease: 'easeOut' }}
                              className="h-full bg-gradient-primary rounded-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-6 pt-4 space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setShowEditModal(true)
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary/10 border border-primary/20 rounded-lg text-primary hover:bg-primary/20 transition-all"
                      >
                        <Edit size={18} />
                        <span className="font-medium">Editar Perfil</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setShowUserProfile(true)
                          setViewingUserId(user.id)
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary/10 border border-primary/20 rounded-lg text-primary hover:bg-primary/20 transition-all"
                      >
                        <User size={18} />
                        <span className="font-medium">Ver meu perfil</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          // Handle logout
                          onClose()
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 hover:bg-red-500/20 transition-all"
                      >
                        <LogOut size={18} />
                        <span className="font-medium">Sair</span>
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16 text-text-secondary">
                    <p>Erro ao carregar perfil</p>
                  </div>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={handleSave}
        user={user}
      />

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
    </>
  )
}

export default UserMenu
