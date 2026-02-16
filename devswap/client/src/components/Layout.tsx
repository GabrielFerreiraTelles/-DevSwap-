import { ReactNode, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, MessageCircle, Briefcase, Settings, Plus, X, Bell, User, Users } from 'lucide-react'
import logo from '/logo.svg'
import Notifications from './Notifications'
import UserMenu from './UserMenu'
import { useNotifications } from '../hooks/useNotifications'
import { useUnreadMessages } from '../hooks/useUnreadMessages'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation()
  const navigate = useNavigate()
  const [fabOpen, setFabOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { unreadCount, refreshCount } = useNotifications()
  const { unreadCount: unreadMessagesCount, refreshCount: refreshMessagesCount } = useUnreadMessages()

  const navItems = [
    { path: '/', icon: Home, label: 'Início' },
    { path: '/messages', icon: MessageCircle, label: 'Mensagens' },
    { path: '/social', icon: Users, label: 'Social' },
    { path: '/my-projects', icon: Briefcase, label: 'Meus Projetos' },
    { path: '/settings', icon: Settings, label: 'Configurações' },
  ]

  const handlePublishClick = () => {
    setFabOpen(false)
    navigate('/')
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('openPublishModal'))
    }, 100)
  }

  const handleNavClick = (path: string) => {
    setFabOpen(false)
    setNotificationsOpen(false)
    setUserMenuOpen(false)
    navigate(path)
  }

  const isActive = (path: string) => {
    return location.pathname === path || 
      (path === '/my-projects' && location.pathname.startsWith('/project'))
  }

  return (
    <div className="min-h-screen bg-primary-dark">
      {/* Top Header - Mobile & Desktop */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 h-16 bg-primary-dark/95 backdrop-blur-lg border-b border-primary/20 z-40 flex items-center justify-between px-4 lg:px-8"
      >
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="DevSwap" className="h-8 lg:h-10" />
        </Link>
        
        <div className="flex items-center gap-3 lg:gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              setNotificationsOpen(true)
              setUserMenuOpen(false)
              setFabOpen(false)
            }}
            className="p-2 text-text-secondary hover:text-text transition-colors relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-accent text-primary-dark text-xs font-bold rounded-full flex items-center justify-center px-1.5 animate-pulse"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </motion.button>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-16 pb-24 lg:pb-8">
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>

      {/* FAB Speed Dial */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {/* Menu Items */}
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-20 right-0 flex flex-col-reverse gap-3 mb-4"
            >
              {navItems.map((item, index) => {
                const Icon = item.icon
                const active = isActive(item.path)
                const isMessages = item.path === '/messages'
                const showBadge = isMessages && unreadMessagesCount > 0
                
                return (
                  <motion.div
                    key={item.path}
                    initial={{ scale: 0, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0, opacity: 0, y: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="relative group"
                  >
                    {/* Tooltip */}
                    <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="bg-primary-dark/95 backdrop-blur-lg border border-primary/20 rounded-lg px-3 py-2 shadow-lg whitespace-nowrap">
                        <span className="text-sm font-medium text-text">{item.label}</span>
                        <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-primary-dark/95"></div>
                      </div>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        handleNavClick(item.path)
                        if (isMessages) {
                          refreshMessagesCount()
                        }
                      }}
                      className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all relative ${
                        active
                          ? 'bg-gradient-primary text-primary-dark ring-2 ring-primary/50'
                          : 'bg-primary-dark/95 backdrop-blur-lg border border-primary/20 text-text hover:bg-primary/20 hover:border-primary/40'
                      }`}
                    >
                      <Icon size={24} />
                      {showBadge && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-accent text-primary-dark text-xs font-bold rounded-full flex items-center justify-center px-1.5 ring-2 ring-primary-dark"
                        >
                          {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                        </motion.span>
                      )}
                    </motion.button>
                  </motion.div>
                )
              })}

              {/* User Profile Button */}
              <motion.div
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0, opacity: 0, y: 20 }}
                transition={{ delay: navItems.length * 0.05 }}
                className="relative group"
              >
                {/* Tooltip */}
                <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="bg-primary-dark/95 backdrop-blur-lg border border-primary/20 rounded-lg px-3 py-2 shadow-lg whitespace-nowrap">
                    <span className="text-sm font-medium text-text">Meu Perfil</span>
                    <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-primary-dark/95"></div>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setUserMenuOpen(true)
                    setFabOpen(false)
                  }}
                  className="w-14 h-14 rounded-full bg-primary-dark/95 backdrop-blur-lg border border-primary/20 text-text hover:bg-primary/20 hover:border-primary/40 flex items-center justify-center shadow-lg transition-all"
                >
                  <User size={24} />
                </motion.button>
              </motion.div>
              
              {/* Publish Button - Last */}
              <motion.div
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0, opacity: 0, y: 20 }}
                transition={{ delay: (navItems.length + 1) * 0.05 }}
                className="relative group"
              >
                {/* Tooltip */}
                <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="bg-primary-dark/95 backdrop-blur-lg border border-primary/20 rounded-lg px-3 py-2 shadow-lg whitespace-nowrap">
                    <span className="text-sm font-medium text-text">Publicar Projeto</span>
                    <div className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-primary-dark/95"></div>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handlePublishClick}
                  className="w-14 h-14 rounded-full bg-gradient-primary text-primary-dark flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
                >
                  <Plus size={24} />
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main FAB Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setFabOpen(!fabOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all ${
            fabOpen
              ? 'bg-red-500/90 hover:bg-red-500'
              : 'bg-gradient-primary hover:bg-gradient-primary/90'
          }`}
        >
          <motion.div
            animate={{ rotate: fabOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
          >
            {fabOpen ? (
              <X className="text-white" size={28} />
            ) : (
              <Plus className="text-primary-dark" size={28} />
            )}
          </motion.div>
        </motion.button>

        {/* Backdrop */}
        <AnimatePresence>
          {fabOpen && !notificationsOpen && !userMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFabOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm -z-10"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Notifications Modal */}
      <Notifications
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onUpdate={refreshCount}
      />

      {/* User Menu Modal */}
      <UserMenu
        isOpen={userMenuOpen}
        onClose={() => setUserMenuOpen(false)}
      />
    </div>
  )
}

export default Layout
