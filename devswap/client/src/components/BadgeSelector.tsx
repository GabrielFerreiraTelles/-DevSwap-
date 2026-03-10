import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, Check, X, Lock, Info } from 'lucide-react'
import axios from 'axios'
import { Badge } from '../types'

interface BadgeSelectorProps {
  userId: number
  onUpdate: () => void
}

const BadgeSelector = ({ userId, onUpdate }: BadgeSelectorProps) => {
  const [badges, setBadges] = useState<Badge[]>([])
  const [activeBadges, setActiveBadges] = useState<string[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBadges()
    fetchUser()
  }, [])

  const fetchBadges = async () => {
    try {
      const response = await axios.get('/api/badges')
      setBadges(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching badges:', error)
      setLoading(false)
    }
  }

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/users/me')
      setUser(response.data)
      setActiveBadges(response.data.activeBadges || [])
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  const toggleBadge = async (badgeId: string) => {
    if (!badges.find(b => b.id === badgeId)?.unlocked) return

    const newActiveBadges = activeBadges.includes(badgeId)
      ? activeBadges.filter(id => id !== badgeId)
      : [...activeBadges, badgeId]

    try {
      await axios.put('/api/users/me', {
        activeBadges: newActiveBadges,
      })
      setActiveBadges(newActiveBadges)
      onUpdate()
    } catch (error) {
      console.error('Error updating badges:', error)
      alert('Erro ao atualizar badges')
    }
  }

  const getRequirementText = (badge: Badge): string => {
    const req = badge.requirements
    const parts: string[] = []

    if (req.xp !== undefined) parts.push(`${req.xp.toLocaleString()} XP`)
    if (req.projectsCompleted !== undefined) parts.push(`${req.projectsCompleted} projetos`)
    if (req.rating !== undefined) parts.push(`Avaliação ${req.rating}+`)
    if (req.warnings !== undefined) parts.push(`Máximo ${req.warnings} advertências`)
    if (req.special) parts.push(req.special)

    return parts.join(' • ') || 'Sempre disponível'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-text mb-2">Selecione suas Badges Ativas</h3>
        <p className="text-text-secondary text-sm">
          Você pode selecionar múltiplas badges para exibir no seu perfil. Apenas badges desbloqueadas podem ser ativadas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {badges.map((badge) => {
          const isUnlocked = badge.unlocked
          const isActive = activeBadges.includes(badge.id)
          const progress = isUnlocked ? 100 : calculateProgress(badge)

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative p-4 rounded-xl border transition-all ${
                isUnlocked
                  ? isActive
                    ? 'bg-primary/[0.06] border-primary/30 ring-2 ring-primary/20'
                    : 'bg-primary-dark/30 border-primary/[0.08] hover:border-primary/20'
                  : 'bg-primary-dark/10 border-primary/5 opacity-60'
              }`}
            >
              {/* Badge Icon */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${badge.color} flex items-center justify-center text-2xl shadow-lg ${
                    !isUnlocked && 'opacity-30 grayscale'
                  }`}
                >
                  {badge.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-text flex items-center gap-2">
                    {badge.name}
                    {isActive && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                      >
                        <Check size={12} className="text-primary-dark" />
                      </motion.span>
                    )}
                  </h4>
                  <p className="text-xs text-text-secondary">{badge.description}</p>
                </div>
              </div>

              {/* Requirements */}
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={14} className="text-text-secondary" />
                  <span className="text-xs font-semibold text-text-secondary">Requisitos:</span>
                </div>
                <p className="text-xs text-text-secondary mb-2">{getRequirementText(badge)}</p>

                {/* Progress Bar */}
                {!isUnlocked && user && (
                  <div className="space-y-1">
                    <div className="h-2 bg-primary-dark rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-gradient-to-r from-primary to-accent"
                      />
                    </div>
                    <p className="text-xs text-text-secondary text-right">{Math.round(progress)}% completo</p>
                  </div>
                )}
              </div>

              {/* Lock/Unlock Status */}
              <div className="flex items-center justify-between">
                {isUnlocked ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleBadge(badge.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary text-primary-dark'
                        : 'bg-primary/[0.08] text-primary border border-primary/[0.08] hover:bg-primary/[0.12]'
                    }`}
                  >
                    {isActive ? 'Ativa' : 'Ativar'}
                  </motion.button>
                ) : (
                  <div className="flex items-center gap-2 text-text-secondary text-sm">
                    <Lock size={14} />
                    <span>Bloqueada</span>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// Helper function to calculate progress towards unlocking a badge
function calculateProgress(badge: Badge): number {
  // This would need user data to calculate actual progress
  // For now, return a placeholder
  return 0
}

export default BadgeSelector
