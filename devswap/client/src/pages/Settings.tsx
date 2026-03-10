import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Bell, Trash2, Award, Save, Edit, X, Plus, Code, MapPin, Globe, Github, Linkedin, GraduationCap, Calendar } from 'lucide-react'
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

  const inputClass = "w-full px-3.5 py-2.5 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all placeholder-text-secondary"

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-6xl">
      <div className="mb-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-text mb-1 tracking-tight">Configurações</h1>
        <p className="text-text-secondary text-sm">Gerencie sua conta e preferências</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
        {[
          { id: 'profile', label: 'Perfil', icon: User },
          { id: 'badges', label: 'Badges', icon: Award },
          { id: 'security', label: 'Segurança', icon: Lock },
          { id: 'danger', label: 'Perigo', icon: Trash2 },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 flex items-center gap-1.5 font-medium transition-all text-sm border-b-2 -mb-[1px] ${activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-secondary hover:text-text'
                }`}
            >
              <Icon size={15} strokeWidth={1.8} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 space-y-4">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-surface/40 border border-primary/[0.06] rounded-xl p-5"
            >
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-16 h-16 rounded-xl bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-xl font-bold text-primary mb-3 overflow-hidden">
                  {user.avatar && user.avatar.startsWith('data:') ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : user.avatar && user.avatar.startsWith('http') ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover"
                      onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; t.parentElement && (t.parentElement.innerHTML = user.name.charAt(0)) }} />
                  ) : (
                    <span>{user.name.charAt(0)}</span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-text mb-0.5">{user.name}</h2>
                <p className="text-text-secondary text-xs mb-2">{user.email}</p>
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {user.activeBadges && user.activeBadges.length > 0 ? (
                    user.activeBadges.map((badgeId) => (
                      <span key={badgeId} className="px-2 py-0.5 bg-primary/[0.08] border border-primary/[0.1] rounded-md text-[11px] text-primary font-medium">{badgeId}</span>
                    ))
                  ) : (
                    <span className="px-2 py-0.5 bg-primary/[0.08] border border-primary/[0.1] rounded-md text-[11px] text-primary font-medium">{user.currentBadge}</span>
                  )}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setShowEditModal(true)}
                className="w-full px-4 py-2.5 bg-primary/10 border border-primary/[0.12] text-primary font-medium rounded-lg hover:bg-primary/15 transition-all flex items-center justify-center gap-1.5 text-sm"
              >
                <Edit size={14} strokeWidth={1.8} />
                Editar Perfil
              </motion.button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-surface/40 border border-primary/[0.06] rounded-xl p-5"
            >
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { value: user.xp.toLocaleString(), label: 'XP Total', color: 'text-primary' },
                  { value: user.projectsCompleted, label: 'Projetos', color: 'text-primary' },
                  { value: user.rating.toFixed(1), label: 'Avaliação', color: 'text-accent' },
                  { value: user.warnings || 0, label: 'Advertências', color: 'text-success' },
                ].map((stat, i) => (
                  <div key={i} className="bg-primary-dark/40 border border-primary/[0.05] rounded-lg p-3 text-center">
                    <div className={`text-lg font-bold ${stat.color} mb-0.5`}>{stat.value}</div>
                    <div className="text-[10px] text-text-secondary uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-2">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-surface/40 border border-primary/[0.06] rounded-xl p-5 h-full"
            >
              <h2 className="text-base font-semibold text-text mb-4">Informações do Perfil</h2>

              <div className="space-y-4">
                {user.bio && (
                  <div>
                    <h3 className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Sobre</h3>
                    <p className="text-text text-sm leading-relaxed">{user.bio}</p>
                  </div>
                )}

                {user.skills && user.skills.length > 0 && (
                  <div>
                    <h3 className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Code size={11} strokeWidth={1.8} /> Habilidades
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {user.skills.map((skill) => (
                        <span key={skill} className="px-2 py-0.5 bg-primary/[0.06] border border-primary/[0.08] rounded-md text-[11px] text-primary/80 font-medium">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {user.yearsOfExperience && (
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <Calendar size={13} strokeWidth={1.5} />
                      <span>{user.yearsOfExperience} anos de experiência</span>
                    </div>
                  )}
                  {user.education && (
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <GraduationCap size={13} strokeWidth={1.5} />
                      <span>{user.education}</span>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <MapPin size={13} strokeWidth={1.5} />
                      <span>{user.location}</span>
                    </div>
                  )}
                </div>

                {(user.website || user.github || user.linkedin) && (
                  <div className="flex items-center gap-2 pt-1">
                    {user.website && <a href={user.website.startsWith('http') ? user.website : `https://${user.website}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]"><Globe size={14} strokeWidth={1.8} /></a>}
                    {user.github && <a href={`https://github.com/${user.github}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]"><Github size={14} strokeWidth={1.8} /></a>}
                    {user.linkedin && <a href={`https://linkedin.com/in/${user.linkedin}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]"><Linkedin size={14} strokeWidth={1.8} /></a>}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Badges Tab */}
      {activeTab === 'badges' && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="bg-surface/40 border border-primary/[0.06] rounded-xl p-5">
          <BadgeSelector userId={user.id} onUpdate={fetchUser} />
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="bg-surface/40 border border-primary/[0.06] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <Lock className="text-primary" size={18} strokeWidth={1.8} />
            <h2 className="text-base font-semibold text-text">Segurança</h2>
          </div>
          <form className="space-y-4 max-w-lg">
            <div>
              <label className="block text-text text-sm mb-1.5">Senha Atual</label>
              <input type="password" className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-text text-sm mb-1.5">Nova Senha</label>
                <input type="password" className={inputClass} />
              </div>
              <div>
                <label className="block text-text text-sm mb-1.5">Confirmar</label>
                <input type="password" className={inputClass} />
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              className="px-4 py-2.5 bg-primary text-primary-dark font-medium rounded-lg transition-all text-sm"
            >
              Alterar Senha
            </motion.button>
          </form>
        </motion.div>
      )}

      {/* Danger Zone */}
      {activeTab === 'danger' && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="bg-danger/[0.04] border border-danger/[0.1] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trash2 className="text-danger" size={18} strokeWidth={1.8} />
            <h2 className="text-base font-semibold text-danger">Zona de Perigo</h2>
          </div>
          <p className="text-text-secondary text-sm mb-4">
            Ações irreversíveis. Tenha certeza antes de prosseguir.
          </p>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="px-4 py-2.5 bg-danger text-white font-medium rounded-lg hover:bg-danger/90 transition-all text-sm"
          >
            Excluir Conta
          </motion.button>
        </motion.div>
      )}

      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={() => { fetchUser(); setShowEditModal(false) }}
        user={user}
      />
    </div>
  )
}

export default Settings
