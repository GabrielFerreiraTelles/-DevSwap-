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
  { name: 'Iniciante', xp: 0, description: 'O Selo de Potencial', color: 'from-primary/60 to-accent/60' },
  { name: 'Promessa', xp: 1000, description: '5 projetos com avaliação 4.5+', color: 'from-success/60 to-accent/60' },
  { name: 'Sabe o que faz', xp: 2000, description: '20 projetos entregues', color: 'from-accent/60 to-primary/60' },
  { name: 'Lobo Solitário', xp: 5000, description: '50 projetos + 0 advertências em 6 meses', color: 'from-warning/60 to-primary/60' },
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
        axios.get(`/api/ratings/user/${1}`),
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
    fetchUser()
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
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg overflow-hidden max-h-[85vh] flex flex-col pointer-events-auto rounded-xl"
                style={{
                  background: 'rgba(36, 40, 59, 0.95)',
                  backdropFilter: 'blur(24px) saturate(180%)',
                  border: '1px solid rgba(129, 161, 193, 0.1)',
                  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
                }}
              >
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                  </div>
                ) : user ? (
                  <div className="overflow-y-auto">
                    {/* User Header */}
                    <div className="p-6 relative" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowEditModal(true)}
                        className="absolute top-4 right-4 p-2 rounded-lg text-text-secondary hover:text-primary hover:bg-primary/[0.06] transition-all"
                        title="Editar perfil"
                      >
                        <Edit size={16} strokeWidth={1.8} />
                      </motion.button>

                      <div className="flex flex-col items-center text-center gap-3">
                        <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-2xl font-bold text-primary overflow-hidden">
                          {user.avatar && user.avatar.startsWith('data:') ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          ) : user.avatar && user.avatar.startsWith('http') ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                const parent = target.parentElement
                                if (parent) parent.innerHTML = user.name.charAt(0)
                              }}
                            />
                          ) : (
                            <span>{user.name.charAt(0)}</span>
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-text mb-0.5">{user.name}</h3>
                          <p className="text-text-secondary text-xs mb-2">{user.email}</p>
                          <div className="flex items-center justify-center gap-2">
                            <span className="px-2 py-0.5 bg-primary/[0.08] border border-primary/[0.1] rounded-md text-xs text-primary font-medium">
                              {user.currentBadge}
                            </span>
                            <span className="text-text-secondary text-xs flex items-center gap-1">
                              <Star size={12} className="text-warning" />
                              {user.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="px-6 py-4 grid grid-cols-3 gap-3" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary mb-0.5">{user.xp.toLocaleString()}</div>
                        <div className="text-[10px] text-text-secondary uppercase tracking-wider">XP</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-accent mb-0.5">{user.rating.toFixed(1)}</div>
                        <div className="text-[10px] text-text-secondary uppercase tracking-wider">Rating</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-success mb-0.5">{user.projectsCompleted}</div>
                        <div className="text-[10px] text-text-secondary uppercase tracking-wider">Projetos</div>
                      </div>
                    </div>

                    {/* Profile Info */}
                    {(user.bio || user.skills || user.location || user.yearsOfExperience || user.education) && (
                      <div className="px-6 py-4 space-y-3" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
                        {user.bio && (
                          <p className="text-text-secondary text-sm leading-relaxed">{user.bio}</p>
                        )}

                        {user.skills && user.skills.length > 0 && (
                          <div>
                            <h4 className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                              <Code size={12} strokeWidth={1.8} />
                              Habilidades
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {user.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2 py-0.5 bg-primary/[0.06] border border-primary/[0.08] rounded-md text-[11px] text-primary/80 font-medium"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {user.yearsOfExperience && (
                            <div className="flex items-center gap-1.5 text-text-secondary">
                              <Calendar size={12} strokeWidth={1.8} />
                              <span>{user.yearsOfExperience} anos</span>
                            </div>
                          )}
                          {user.education && (
                            <div className="flex items-center gap-1.5 text-text-secondary">
                              <GraduationCap size={12} strokeWidth={1.8} />
                              <span className="truncate">{user.education}</span>
                            </div>
                          )}
                          {user.location && (
                            <div className="flex items-center gap-1.5 text-text-secondary">
                              <MapPin size={12} strokeWidth={1.8} />
                              <span>{user.location}</span>
                            </div>
                          )}
                        </div>

                        {(user.website || user.github || user.linkedin) && (
                          <div className="flex items-center gap-2 pt-1">
                            {user.website && (
                              <a href={user.website.startsWith('http') ? user.website : `https://${user.website}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]">
                                <Globe size={14} strokeWidth={1.8} />
                              </a>
                            )}
                            {user.github && (
                              <a href={`https://github.com/${user.github}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]">
                                <Github size={14} strokeWidth={1.8} />
                              </a>
                            )}
                            {user.linkedin && (
                              <a href={`https://linkedin.com/in/${user.linkedin}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]">
                                <Linkedin size={14} strokeWidth={1.8} />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Badge & XP */}
                    <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${BADGES[getCurrentBadgeIndex()]?.color || 'from-primary to-accent'} flex items-center justify-center`}>
                          <Award size={16} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <h5 className="text-sm font-semibold text-text">{user.currentBadge}</h5>
                          <p className="text-text-secondary text-[11px]">
                            {BADGES[getCurrentBadgeIndex()]?.description || 'Badge atual'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-text-secondary">
                            <span className="text-primary font-semibold">{user.xp.toLocaleString()}</span> / {user.xpForNextBadge.toLocaleString()} XP
                          </span>
                          <span className="text-primary/60">
                            {xpNeeded.toLocaleString()} → {user.nextBadge}
                          </span>
                        </div>
                        <div className="h-1.5 bg-primary-dark/60 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-4 space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setShowEditModal(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.1] transition-all text-sm font-medium"
                      >
                        <Edit size={15} strokeWidth={1.8} />
                        Editar Perfil
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          setShowUserProfile(true)
                          setViewingUserId(user.id)
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.1] transition-all text-sm font-medium"
                      >
                        <User size={15} strokeWidth={1.8} />
                        Ver meu perfil
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => onClose()}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-danger/[0.06] border border-danger/[0.08] rounded-lg text-danger hover:bg-danger/[0.1] transition-all text-sm font-medium"
                      >
                        <LogOut size={15} strokeWidth={1.8} />
                        Sair
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16 text-text-secondary text-sm">
                    <p>Erro ao carregar perfil</p>
                  </div>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={handleSave}
        user={user}
      />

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
