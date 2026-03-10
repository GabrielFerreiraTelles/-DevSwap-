import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Bell, CheckCircle, AlertCircle, Info } from 'lucide-react'
import axios from 'axios'

interface Notification {
  id: number
  type: 'success' | 'info' | 'warning' | 'project'
  title: string
  message: string
  timestamp: string
  read: boolean
  link?: string
}

interface NotificationsProps {
  isOpen: boolean
  onClose: () => void
  onUpdate?: () => void
}

const Notifications = ({ isOpen, onClose, onUpdate }: NotificationsProps) => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      fetchNotifications()
    }
  }, [isOpen])

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/api/notifications')
      setNotifications(response.data.notifications)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching notifications:', error)
      setLoading(false)
    }
  }

  const markAsRead = async (id: number) => {
    try {
      await axios.put(`/api/notifications/${id}/read`)
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ))
      onUpdate?.()
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all')
      setNotifications(notifications.map(n => ({ ...n, read: true })))
      onUpdate?.()
    } catch (error) {
      console.error('Error marking all as read:', error)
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
    if (diffMins < 60) return `${diffMins} min`
    if (diffHours < 24) return `${diffHours}h`
    if (diffDays < 7) return `${diffDays}d`
    return date.toLocaleDateString('pt-BR')
  }

  const getIcon = (type: string) => {
    const size = 16
    const strokeWidth = 1.8
    switch (type) {
      case 'success':
        return <CheckCircle className="text-success" size={size} strokeWidth={strokeWidth} />
      case 'warning':
        return <AlertCircle className="text-warning" size={size} strokeWidth={strokeWidth} />
      case 'project':
        return <Bell className="text-primary" size={size} strokeWidth={strokeWidth} />
      default:
        return <Info className="text-primary" size={size} strokeWidth={strokeWidth} />
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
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
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-20 right-4 lg:right-8 w-96 max-w-[calc(100vw-2rem)] z-50 max-h-[calc(100vh-6rem)] flex flex-col rounded-xl overflow-hidden"
            style={{
              background: 'rgba(36, 40, 59, 0.95)',
              backdropFilter: 'blur(24px) saturate(180%)',
              border: '1px solid rgba(129, 161, 193, 0.1)',
              boxShadow: '0 16px 48px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Header */}
            <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-semibold text-text">Notificações</h3>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-primary/15 text-primary text-[10px] font-semibold rounded-md">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] text-primary/60 hover:text-primary transition-colors font-medium"
                  >
                    Marcar todas
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1 text-text-secondary hover:text-text transition-colors rounded-md hover:bg-primary/[0.06]"
                >
                  <X size={16} strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-12 text-text-secondary">
                  <Bell className="mx-auto mb-3 opacity-30" size={32} strokeWidth={1.5} />
                  <p className="text-sm">Nenhuma notificação</p>
                </div>
              ) : (
                <div>
                  {notifications.map((notification, index) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => {
                        if (!notification.read) markAsRead(notification.id)
                        if (notification.link) {
                          navigate(notification.link)
                          onClose()
                        }
                      }}
                      className={`px-4 py-3 hover:bg-primary/[0.04] transition-colors cursor-pointer ${!notification.read ? 'bg-primary/[0.03]' : ''
                        }`}
                      style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.04)' }}
                    >
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-0.5">
                            <h4 className="font-medium text-text text-sm leading-snug">
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="text-[10px] text-text-secondary">
                                {formatTime(notification.timestamp)}
                              </span>
                              {!notification.read && (
                                <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                              )}
                            </div>
                          </div>
                          <p className="text-text-secondary text-xs leading-relaxed line-clamp-2">
                            {notification.message}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default Notifications
