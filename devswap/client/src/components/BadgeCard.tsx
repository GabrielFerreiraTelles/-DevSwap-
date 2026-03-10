import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Award, TrendingUp, Star } from 'lucide-react'
import axios from 'axios'

interface User {
  xp: number
  currentBadge: string
  nextBadge: string
  xpForNextBadge: number
  rating?: number
  projectsCompleted?: number
  name?: string
  avatar?: string
}

const BadgeCard = () => {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/users/me')
      setUser(response.data)
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  if (!user) return null

  const progress = ((user.xp / user.xpForNextBadge) * 100).toFixed(0)
  const xpNeeded = user.xpForNextBadge - user.xp

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-surface/60 border border-primary/[0.08] rounded-xl p-4 lg:p-5 overflow-hidden relative"
    >
      <div className="relative flex items-center gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-xl bg-primary/10 border border-primary/[0.12] flex items-center justify-center">
            {user.avatar ? (
              <span className="text-xl lg:text-2xl font-bold text-primary">{user.avatar}</span>
            ) : (
              <span className="text-xl lg:text-2xl font-bold text-primary">
                {user.name.charAt(0)}
              </span>
            )}
          </div>
          {/* Badge indicator */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="absolute -bottom-1 -right-1 w-5 h-5 lg:w-6 lg:h-6 bg-primary rounded-lg flex items-center justify-center border-2 border-primary-dark"
          >
            <Award className="text-primary-dark" size={12} />
          </motion.div>
        </div>

        {/* User info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base lg:text-lg font-semibold text-text truncate">
              {user.name || 'Usuário'}
            </h3>
            {user.rating && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-warning/10 border border-warning/15 rounded-md">
                <Star className="text-warning" size={10} />
                <span className="text-[10px] font-semibold text-warning">{user.rating}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mb-3 text-xs">
            <span className="px-2 py-0.5 bg-primary/[0.08] border border-primary/[0.1] rounded-md text-primary font-medium">
              {user.currentBadge}
            </span>
            {user.projectsCompleted !== undefined && (
              <span className="text-text-secondary">
                {user.projectsCompleted} projetos
              </span>
            )}
          </div>

          {/* XP Progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-text-secondary">
                <span className="text-primary font-semibold">{user.xp.toLocaleString()}</span> / {user.xpForNextBadge.toLocaleString()} XP
              </span>
              <span className="text-primary/70 font-medium">
                {xpNeeded.toLocaleString()} XP → {user.nextBadge}
              </span>
            </div>

            <div className="h-1.5 bg-primary-dark/60 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full relative overflow-hidden"
              >
                <motion.div
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Quick stats - Desktop only */}
        {user.rating && (
          <div className="hidden lg:flex flex-col items-end gap-2 flex-shrink-0">
            <div className="text-right">
              <div className="text-xl font-bold text-primary">{user.xp.toLocaleString()}</div>
              <div className="text-[10px] text-text-secondary uppercase tracking-wider">XP Total</div>
            </div>
            <div className="p-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg">
              <TrendingUp className="text-primary/60" size={16} />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default BadgeCard
