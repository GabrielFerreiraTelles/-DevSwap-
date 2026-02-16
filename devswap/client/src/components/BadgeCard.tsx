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
      className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-2xl p-4 lg:p-5 overflow-hidden relative"
    >
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      
      <div className="relative flex items-center gap-4">
        {/* Avatar with badge icon */}
        <div className="relative flex-shrink-0">
          <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-gradient-primary flex items-center justify-center shadow-lg ring-2 ring-primary/30">
            {user.avatar ? (
              <span className="text-2xl lg:text-3xl font-bold text-primary-dark">{user.avatar}</span>
            ) : (
              <span className="text-2xl lg:text-3xl font-bold text-primary-dark">
                {user.name.charAt(0)}
              </span>
            )}
          </div>
          {/* Badge indicator */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="absolute -bottom-1 -right-1 w-6 h-6 lg:w-7 lg:h-7 bg-accent rounded-full flex items-center justify-center border-2 border-primary-dark shadow-lg"
          >
            <Award className="text-primary-dark" size={14} />
          </motion.div>
        </div>
        
        {/* User info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg lg:text-xl font-bold text-text truncate">
              {user.name || 'Usuário'}
            </h3>
            {user.rating && (
              <div className="flex items-center gap-1 px-2 py-0.5 bg-accent/20 border border-accent/30 rounded-full">
                <Star className="text-accent" size={12} />
                <span className="text-xs font-semibold text-accent">{user.rating}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3 mb-3 text-xs lg:text-sm">
            <span className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-full text-primary font-medium">
              {user.currentBadge}
            </span>
            {user.projectsCompleted !== undefined && (
              <span className="text-text-secondary">
                {user.projectsCompleted} projetos
              </span>
            )}
          </div>
          
          {/* XP Progress - Compact */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-text-secondary">
                <span className="text-primary font-bold">{user.xp.toLocaleString()}</span> / {user.xpForNextBadge.toLocaleString()} XP
              </span>
              <span className="text-accent font-semibold">
                {xpNeeded.toLocaleString()} XP para {user.nextBadge}
              </span>
            </div>
            
            <div className="h-2 bg-primary-dark/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-primary via-accent to-primary rounded-full relative overflow-hidden"
              >
                {/* Shimmer effect */}
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2,
                    ease: 'linear',
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
              </motion.div>
            </div>
          </div>
        </div>
        
        {/* Quick stats - Desktop only */}
        {user.rating && (
          <div className="hidden lg:flex flex-col items-end gap-2 flex-shrink-0">
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{user.xp.toLocaleString()}</div>
              <div className="text-xs text-text-secondary">XP Total</div>
            </div>
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="p-2 bg-primary/10 border border-primary/20 rounded-lg"
            >
              <TrendingUp className="text-primary" size={20} />
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default BadgeCard
