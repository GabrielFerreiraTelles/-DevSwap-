import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Bell, Trash2, Award, Save, Edit, X, Plus, Trash2 as TrashIcon, Code, MapPin, Globe, Github, Linkedin, GraduationCap, Calendar } from 'lucide-react'
import axios from 'axios'
import { User as UserType } from '../types'
import BadgeSelector from '../components/BadgeSelector'
import EditProfileModal from '../components/EditProfileModal'

const Settings = () => {
  const [user, setUser] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'badges' | 'security' | 'danger'>('profile')

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/users/me')
      setUser(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching user:', error)
      setLoading(false)
    }
  }

  const handleSaveProfile = async (formData: any) => {
    try {
      await axios.put('/api/users/me', formData)
      await fetchUser()
      setShowEditModal(false)
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Erro ao atualizar perfil')
    }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in max-w-7xl">
      <div className="mb-4">
        <h1 className="text-4xl font-bold text-text mb-1">Configurações</h1>
        <p className="text-text-secondary">Gerencie sua conta e preferências</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-primary/20 mb-4">
        {[
          { id: 'profile', label: 'Perfil', icon: User },
          { id: 'badges', label: 'Badges', icon: Award },
          { id: 'security', label: 'Segurança', icon: Lock },
          { id: 'danger', label: 'Zona de Perigo', icon: Trash2 },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 flex items-center gap-2 font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-secondary hover:text-text'
              }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - Profile Header & Stats */}
          <div className="lg:col-span-1 space-y-4">
            {/* Profile Header */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6"
            >
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center text-2xl font-bold text-primary-dark ring-4 ring-primary/30 mb-3 overflow-hidden">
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
                <h2 className="text-xl font-bold text-text mb-1">{user.name}</h2>
                <p className="text-text-secondary text-sm mb-3">{user.email}</p>
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  {user.activeBadges && user.activeBadges.length > 0 ? (
                    user.activeBadges.map((badgeId) => (
                      <span
                        key={badgeId}
                        className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs text-primary"
                      >
                        {badgeId}
                      </span>
                    ))
                  ) : (
                    <span className="px-2 py-1 bg-accent/20 border border-accent/30 rounded-full text-xs text-accent">
                      {user.currentBadge}
                    </span>
                  )}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowEditModal(true)}
                className="w-full px-4 py-2 bg-primary text-primary-dark font-semibold rounded-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
              >
                <Edit size={16} />
                Editar Perfil
              </motion.button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-primary-dark/50 border border-primary/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-primary mb-1">{user.xp.toLocaleString()}</div>
                  <div className="text-text-secondary text-xs">XP Total</div>
                </div>
                <div className="bg-primary-dark/50 border border-primary/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-primary mb-1">{user.projectsCompleted}</div>
                  <div className="text-text-secondary text-xs">Projetos</div>
                </div>
                <div className="bg-primary-dark/50 border border-primary/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-accent mb-1">{user.rating.toFixed(1)}</div>
                  <div className="text-text-secondary text-xs">Avaliação</div>
                </div>
                <div className="bg-primary-dark/50 border border-primary/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-success mb-1">{user.warnings || 0}</div>
                  <div className="text-text-secondary text-xs">Advertências</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Profile Information */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6 h-full"
            >
              <h2 className="text-xl font-bold text-text mb-4">Informações do Perfil</h2>

              <div className="space-y-4">
                {user.bio && (
                  <div>
                    <h3 className="text-sm font-semibold text-text-secondary mb-2">Sobre você</h3>
                    <p className="text-text text-sm leading-relaxed">{user.bio}</p>
                  </div>
                )}

                {user.skills && user.skills.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2">
                      <Code size={16} />
                      Habilidades
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-sm text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {user.yearsOfExperience && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <Calendar size={16} />
                      <span>{user.yearsOfExperience} anos de experiência</span>
                    </div>
                  )}
                  {user.education && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <GraduationCap size={16} />
                      <span>{user.education}</span>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <MapPin size={16} />
                      <span>{user.location}</span>
                    </div>
                  )}
                </div>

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
            </motion.div>
          </div>
        </div>
      )}

      {/* Badges Tab */}
      {activeTab === 'badges' && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6"
        >
          <BadgeSelector userId={user.id} onUpdate={fetchUser} />
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Lock className="text-primary" size={24} />
            <h2 className="text-2xl font-bold text-text">Segurança</h2>
          </div>
          <form className="space-y-4">
            <div>
              <label className="block text-text mb-2">Senha Atual</label>
              <input
                type="password"
                className="w-full px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-text mb-2">Nova Senha</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-text mb-2">Confirmar Nova Senha</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="px-6 py-3 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Alterar Senha
            </motion.button>
          </form>
        </motion.div>
      )}

      {/* Danger Zone Tab */}
      {activeTab === 'danger' && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-red-500/10 backdrop-blur-sm border border-red-500/30 rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Trash2 className="text-red-500" size={24} />
            <h2 className="text-2xl font-bold text-red-500">Zona de Perigo</h2>
          </div>
          <p className="text-text-secondary mb-4">
            Ações nesta seção são irreversíveis. Por favor, tenha certeza antes de prosseguir.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all"
          >
            Excluir Conta Permanentemente
          </motion.button>
        </motion.div>
      )}

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={() => {
          fetchUser()
          setShowEditModal(false)
        }}
        user={user}
      />
    </div>
  )
}

export default Settings
