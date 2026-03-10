import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Award, Save, Edit, Trash2, Code, MapPin, Globe, Github, Linkedin, GraduationCap, Calendar, Eye, EyeOff, AlertTriangle, X } from 'lucide-react'
import axios from 'axios'
import { User as UserType } from '../types'
import BadgeSelector from '../components/BadgeSelector'
import EditProfileModal from '../components/EditProfileModal'

const Settings = () => {
  const [user, setUser] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'badges' | 'security'>('profile')
  const [showPassword, setShowPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null)
  const [userBadges, setUserBadges] = useState<string[]>(['Iniciante', 'Promessa']) // Simulação - apenas badges 100% desbloqueadas
  const [userProgress, setUserProgress] = useState({
    'Iniciante': { current: 100, required: 100 },
    'Promessa': { current: 100, required: 100 },
    'Expert': { current: 65, required: 100 },
    'Lobo Solitário': { current: 30, required: 100 },
    'Relâmpago': { current: 80, required: 100 }, // Apenas 80% - não desbloqueada
    'Mestre de Stack': { current: 40, required: 100 },
    'Mentor': { current: 20, required: 100 },
    'Perfeccionista': { current: 55, required: 100 },
    'Foguete': { current: 70, required: 100 },
    'Code Master': { current: 85, required: 100 },
    'Linux Wizard': { current: 15, required: 100 },
    'Bug Hunter': { current: 90, required: 100 },
    'FullStack': { current: 60, required: 100 },
    'DB Architect': { current: 25, required: 100 },
    'Cloud Guru': { current: 35, required: 100 },
    'Git God': { current: 75, required: 100 },
    'Veterano': { current: 95, required: 100 },
    'Comunitário': { current: 50, required: 100 },
    'AI Specialist': { current: 10, required: 100 },
    'Segurança': { current: 45, required: 100 },
    'Maintainer': { current: 80, required: 100 },
    'Designer': { current: 65, required: 100 },
    'Mobile Dev': { current: 30, required: 100 },
    'Data Scientist': { current: 20, required: 100 },
  })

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

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('As senhas não coincidem')
      return
    }
    try {
      await axios.put('/api/users/me/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      alert('Senha alterada com sucesso!')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      console.error('Error changing password:', error)
      alert('Erro ao alterar senha')
    }
  }

  const handleDeleteAccount = async () => {
    if (window.confirm('Tem certeza que deseja excluir sua conta? Esta ação é irreversível.')) {
      try {
        await axios.delete('/api/users/me')
        window.location.href = '/'
      } catch (error) {
        console.error('Error deleting account:', error)
        alert('Erro ao excluir conta')
      }
    }
  }

  const toggleBadgeActivation = (badgeName: string) => {
    const badgeProgress = getBadgeProgress(badgeName)
    
    // Só permite ativar se a badge estiver 100% desbloqueada
    if (badgeProgress.current < 100) {
      return // Não faz nada se não estiver desbloqueada
    }
    
    setUserBadges(prev => 
      prev.includes(badgeName) 
        ? prev.filter(b => b !== badgeName)
        : [...prev, badgeName]
    )
  }

  const getBadgeProgress = (badgeName: string) => {
    return userProgress[badgeName as keyof typeof userProgress] || { current: 0, required: 100 }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-text mb-2 tracking-tight">Configurações</h1>
        <p className="text-text-secondary text-base">Gerencie sua conta e preferências</p>
      </div>

      {/* Modern Tabs */}
      <div className="mb-8">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center bg-surface/20 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-1">
            {[
              { id: 'profile', label: 'Perfil', icon: User },
              { id: 'badges', label: 'Badges', icon: Award },
              { id: 'security', label: 'Segurança', icon: Lock },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-6 py-3 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm font-medium z-10 ${
                    activeTab === tab.id
                      ? 'text-primary-dark shadow-sm'
                      : 'text-text-secondary hover:text-text hover:bg-primary/[0.05]'
                  }`}
                >
                  <Icon size={16} strokeWidth={2} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-primary rounded-lg shadow-lg shadow-primary/20 -z-10"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Profile Card */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="xl:col-span-1"
          >
            <div className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6 sticky top-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/[0.15] flex items-center justify-center text-2xl font-bold text-primary mb-4 overflow-hidden shadow-lg">
                  {user.avatar && user.avatar.startsWith('data:') ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : user.avatar && user.avatar.startsWith('http') ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover"
                      onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; t.parentElement && (t.parentElement.innerHTML = user.name.charAt(0)) }} />
                  ) : (
                    <span>{user.name.charAt(0)}</span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-text mb-1">{user.name}</h2>
                <p className="text-text-secondary text-sm mb-4">{user.email}</p>
                <div className="flex items-center gap-1.5 flex-wrap justify-center mb-4">
                  {user.activeBadges && user.activeBadges.length > 0 ? (
                    user.activeBadges.map((badgeId) => (
                      <span key={badgeId} className="px-2.5 py-1 bg-primary/[0.08] border border-primary/[0.12] rounded-lg text-xs text-primary font-medium">{badgeId}</span>
                    ))
                  ) : (
                    <span className="px-2.5 py-1 bg-primary/[0.08] border border-primary/[0.12] rounded-lg text-xs text-primary font-medium">{user.currentBadge}</span>
                  )}
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowEditModal(true)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/[0.15] text-primary font-medium rounded-xl hover:from-primary/15 hover:to-primary/10 transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
                >
                  <Edit size={16} strokeWidth={2} />
                  Editar Perfil
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="xl:col-span-3 space-y-6"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { value: user.xp.toLocaleString(), label: 'XP Total', color: 'from-primary/20 to-primary/10', icon: '⚡' },
                { value: user.projectsCompleted, label: 'Projetos', color: 'from-accent/20 to-accent/10', icon: '🚀' },
                { value: user.rating.toFixed(1), label: 'Avaliação', color: 'from-success/20 to-success/10', icon: '⭐' },
                { value: user.warnings || 0, label: 'Advertências', color: 'from-warning/20 to-warning/10', icon: '⚠️' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className={`bg-gradient-to-br ${stat.color} border border-primary/[0.08] rounded-xl p-4 text-center backdrop-blur-sm`}
                >
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className="text-2xl font-bold text-text mb-1">{stat.value}</div>
                  <div className="text-xs text-text-secondary uppercase tracking-wider font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Profile Information */}
            <div className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6">
              <h3 className="text-lg font-semibold text-text mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <User size={16} strokeWidth={2} className="text-primary" />
                </div>
                Informações do Perfil
              </h3>

              <div className="space-y-6">
                {user.bio && (
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Sobre</h4>
                    <p className="text-text leading-relaxed">{user.bio}</p>
                  </motion.div>
                )}

                {user.skills && user.skills.length > 0 && (
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Code size={12} strokeWidth={2} /> Habilidades
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill) => (
                        <span key={skill} className="px-3 py-1.5 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-xs text-primary/80 font-medium hover:bg-primary/[0.10] transition-colors">{skill}</span>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
                >
                  {user.yearsOfExperience && (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Calendar size={16} strokeWidth={2} className="text-primary/60" />
                      <span className="text-sm">{user.yearsOfExperience} anos de experiência</span>
                    </div>
                  )}
                  {user.education && (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <GraduationCap size={16} strokeWidth={2} className="text-primary/60" />
                      <span className="text-sm">{user.education}</span>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <MapPin size={16} strokeWidth={2} className="text-primary/60" />
                      <span className="text-sm">{user.location}</span>
                    </div>
                  )}
                </motion.div>

                {(user.website || user.github || user.linkedin) && (
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center gap-3 pt-2"
                  >
                    {user.website && (
                      <a href={user.website.startsWith('http') ? user.website : `https://${user.website}`} target="_blank" rel="noopener noreferrer" 
                         className="p-2.5 text-text-secondary hover:text-primary hover:bg-primary/[0.08] transition-all rounded-lg border border-primary/[0.05]">
                        <Globe size={16} strokeWidth={2} />
                      </a>
                    )}
                    {user.github && (
                      <a href={`https://github.com/${user.github}`} target="_blank" rel="noopener noreferrer" 
                         className="p-2.5 text-text-secondary hover:text-primary hover:bg-primary/[0.08] transition-all rounded-lg border border-primary/[0.05]">
                        <Github size={16} strokeWidth={2} />
                      </a>
                    )}
                    {user.linkedin && (
                      <a href={`https://linkedin.com/in/${user.linkedin}`} target="_blank" rel="noopener noreferrer" 
                         className="p-2.5 text-text-secondary hover:text-primary hover:bg-primary/[0.08] transition-all rounded-lg border border-primary/[0.05]">
                        <Linkedin size={16} strokeWidth={2} />
                      </a>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Badges Tab */}
      {activeTab === 'badges' && (
        <div className="space-y-6">
          {/* Badges Ativas */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text mb-2 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-success/20 to-success/10 rounded-lg flex items-center justify-center">
                  <Award size={16} strokeWidth={2} className="text-success" />
                </div>
                Badges Ativas
              </h3>
              <p className="text-text-secondary text-sm">Badges selecionadas para exibir no seu perfil público</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {userBadges.map((badgeName, index) => {
                const badgeInfo = {
                  'Iniciante': { icon: '🌱', description: 'Você começou sua jornada na DevSwap', requirement: 'Sempre disponível' },
                  'Promessa': { icon: '⭐', description: 'Primeiros projetos entregues com sucesso', requirement: 'Completar 3 projetos' },
                  'Expert': { icon: '🔥', description: 'Desenvolvedor experiente e confiável', requirement: 'Completar 20 projetos + avaliação 4.5+' },
                  'Lobo Solitário': { icon: '👑', description: 'Trabalho independente de alta qualidade', requirement: 'Completar 50 projetos sozinho' },
                  'Relâmpago': { icon: '⚡', description: 'Entregas rápidas e eficientes', requirement: '5 entregues antes do prazo' },
                  'Mestre de Stack': { icon: '📚', description: 'Domínio de múltiplas tecnologias', requirement: 'Projetos em 5+ tecnologias diferentes' },
                  'Mentor': { icon: '👥', description: 'Ajuda outros desenvolvedores', requirement: 'Ajudar 10 devs + avaliação 4.8+' },
                  'Perfeccionista': { icon: '🏆', description: 'Qualidade excepcional nas entregas', requirement: '30 projetos sem revisões' },
                  'Foguete': { icon: '🚀', description: 'Crescimento rápido na plataforma', requirement: 'Alcançar 10.000 XP em 30 dias' },
                  'Code Master': { icon: '💻', description: 'Maestria em programação', requirement: '100 projetos completos' },
                  'Linux Wizard': { icon: '🐧', description: 'Especialista em sistemas Linux', requirement: '20 projetos com Linux/Backend' },
                  'Bug Hunter': { icon: '🐛', description: 'Habilidade em encontrar e corrigir bugs', requirement: '50 bugs resolvidos' },
                  'FullStack': { icon: '💻', description: 'Competência completa frontend e backend', requirement: '25 projetos fullstack' },
                  'DB Architect': { icon: '🗄️', description: 'Especialista em banco de dados', requirement: '30 projetos com DB complexo' },
                  'Cloud Guru': { icon: '☁️', description: 'Maestria em serviços cloud', requirement: '20 projetos em AWS/Azure/GCP' },
                  'Git God': { icon: '🔧', description: 'Controle de versão exemplar', requirement: '200+ commits em projetos' },
                  'Veterano': { icon: '🎖️', description: 'Membro antigo e ativo', requirement: '1+ ano na plataforma' },
                  'Comunitário': { icon: '❤️', description: 'Contribuições para a comunidade', requirement: '100+ interações úteis' },
                  'AI Specialist': { icon: '🤖', description: 'Especialista em Inteligência Artificial', requirement: '15 projetos com IA/ML' },
                  'Segurança': { icon: '🛡️', description: 'Foco em segurança da informação', requirement: '20 projetos com foco em segurança' },
                  'Maintainer': { icon: '🔨', description: 'Manutenção de código legado', requirement: '25 projetos de manutenção' },
                  'Designer': { icon: '🎨', description: 'Habilidades de design excepcionais', requirement: '30 projetos com UI/UX' },
                  'Mobile Dev': { icon: '📱', description: 'Especialista em desenvolvimento mobile', requirement: '20 projetos iOS/Android' },
                  'Data Scientist': { icon: '📊', description: 'Análise e ciência de dados', requirement: '15 projetos com Data Science' },
                }[badgeName as keyof typeof badgeInfo] || { icon: '🎖️', description: 'Badge desconhecida', requirement: 'Requisito desconhecido' }
                
                return (
                  <motion.div
                    key={badgeName}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col items-center p-4 bg-gradient-to-br from-success/10 to-success/5 border border-success/[0.20] rounded-lg hover:border-success/[0.30] transition-all cursor-pointer group relative"
                  >
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-success/20 to-success/10 flex items-center justify-center text-2xl mb-2 group-hover:scale-110 transition-transform">
                      {badgeInfo.icon}
                    </div>
                    <span className="text-xs text-text text-center font-medium mb-1">{badgeName}</span>
                    <div className="text-[10px] text-success text-center font-medium">Ativa</div>
                  </motion.div>
                )
              })}
            </div>
            
            <div className="mt-6 p-4 bg-primary/[0.05] border border-primary/[0.08] rounded-lg">
              <p className="text-text-secondary text-sm text-center">
                <span className="text-primary font-medium">{userBadges.length} badges</span> estão ativas no seu perfil. 
                Você pode selecionar até <span className="text-primary font-medium">5 badges</span> para exibir.
              </p>
            </div>
          </motion.div>

          {/* Minhas Badges */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text mb-2 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-accent/20 to-accent/10 rounded-lg flex items-center justify-center">
                  <Award size={16} strokeWidth={2} className="text-accent" />
                </div>
                Minhas Badges
              </h3>
              <p className="text-text-secondary text-sm">Badges que você desbloqueou e pode ativar no perfil</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Object.entries(userProgress)
                .filter(([badgeName, progress]) => progress.current >= 100)
                .map(([badgeName, progress], index) => {
                  const isActive = userBadges.includes(badgeName)
                  const badgeInfo = {
                    'Iniciante': { icon: '🌱', description: 'Você começou sua jornada na DevSwap', requirement: 'Sempre disponível' },
                    'Promessa': { icon: '⭐', description: 'Primeiros projetos entregues com sucesso', requirement: 'Completar 3 projetos' },
                    'Expert': { icon: '🔥', description: 'Desenvolvedor experiente e confiável', requirement: 'Completar 20 projetos + avaliação 4.5+' },
                    'Lobo Solitário': { icon: '👑', description: 'Trabalho independente de alta qualidade', requirement: 'Completar 50 projetos sozinho' },
                    'Relâmpago': { icon: '⚡', description: 'Entregas rápidas e eficientes', requirement: '5 entregues antes do prazo' },
                    'Mestre de Stack': { icon: '📚', description: 'Domínio de múltiplas tecnologias', requirement: 'Projetos em 5+ tecnologias diferentes' },
                    'Mentor': { icon: '👥', description: 'Ajuda outros desenvolvedores', requirement: 'Ajudar 10 devs + avaliação 4.8+' },
                    'Perfeccionista': { icon: '🏆', description: 'Qualidade excepcional nas entregas', requirement: '30 projetos sem revisões' },
                    'Foguete': { icon: '🚀', description: 'Crescimento rápido na plataforma', requirement: 'Alcançar 10.000 XP em 30 dias' },
                    'Code Master': { icon: '💻', description: 'Maestria em programação', requirement: '100 projetos completos' },
                    'Linux Wizard': { icon: '🐧', description: 'Especialista em sistemas Linux', requirement: '20 projetos com Linux/Backend' },
                    'Bug Hunter': { icon: '🐛', description: 'Habilidade em encontrar e corrigir bugs', requirement: '50 bugs resolvidos' },
                    'FullStack': { icon: '�', description: 'Competência completa frontend e backend', requirement: '25 projetos fullstack' },
                    'DB Architect': { icon: '🗄️', description: 'Especialista em banco de dados', requirement: '30 projetos com DB complexo' },
                    'Cloud Guru': { icon: '☁️', description: 'Maestria em serviços cloud', requirement: '20 projetos em AWS/Azure/GCP' },
                    'Git God': { icon: '🔧', description: 'Controle de versão exemplar', requirement: '200+ commits em projetos' },
                    'Veterano': { icon: '🎖️', description: 'Membro antigo e ativo', requirement: '1+ ano na plataforma' },
                    'Comunitário': { icon: '❤️', description: 'Contribuições para a comunidade', requirement: '100+ interações úteis' },
                    'AI Specialist': { icon: '🤖', description: 'Especialista em Inteligência Artificial', requirement: '15 projetos com IA/ML' },
                    'Segurança': { icon: '🛡️', description: 'Foco em segurança da informação', requirement: '20 projetos com foco em segurança' },
                    'Maintainer': { icon: '🔨', description: 'Manutenção de código legado', requirement: '25 projetos de manutenção' },
                    'Designer': { icon: '🎨', description: 'Habilidades de design excepcionais', requirement: '30 projetos com UI/UX' },
                    'Mobile Dev': { icon: '📱', description: 'Especialista em desenvolvimento mobile', requirement: '20 projetos iOS/Android' },
                    'Data Scientist': { icon: '📊', description: 'Análise e ciência de dados', requirement: '15 projetos com Data Science' },
                  }[badgeName as keyof typeof badgeInfo] || { icon: '🎖️', description: 'Badge desconhecida', requirement: 'Requisito desconhecido' }
                  
                  return (
                    <motion.div
                      key={badgeName}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      className={`p-4 rounded-lg border transition-all cursor-pointer group ${
                        isActive 
                          ? 'bg-gradient-to-br from-success/10 to-success/5 border-success/[0.20]' 
                          : 'bg-gradient-to-br from-accent/10 to-accent/5 border-accent/[0.15]'
                      }`}
                      onClick={() => toggleBadgeActivation(badgeName)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center text-2xl transition-transform group-hover:scale-110">
                          {badgeInfo.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-text">{badgeName}</span>
                            <span className="px-1.5 py-0.5 bg-success/10 border border-success/[0.15] rounded text-[10px] text-success font-medium">Desbloqueada</span>
                          </div>
                          <p className="text-xs text-text-secondary mb-2 leading-relaxed">{badgeInfo.description}</p>
                          <div className="text-xs text-text-secondary">
                            <span>Requisito: </span>
                            <span className="text-accent font-medium">{badgeInfo.requirement}</span>
                          </div>
                          <div className="mt-2">
                            <button
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isActive 
                                  ? 'bg-success text-white hover:bg-success/90' 
                                  : 'bg-accent/10 text-accent border border-accent/[0.15] hover:bg-accent/20'
                              }`}
                            >
                              {isActive ? '✓ Ativa no perfil' : '+ Ativar no perfil'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
            </div>
          </motion.div>

          {/* Todas as Badges */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text mb-2 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                  <Award size={16} strokeWidth={2} className="text-primary" />
                </div>
                Todas as Badges
              </h3>
              <p className="text-text-secondary text-sm">Clique em uma badge para ver seu progresso atual</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {Object.entries(userProgress).map(([badgeName, progress], index) => {
                const badgeInfo = {
                  'Iniciante': { icon: '🌱', description: 'Você começou sua jornada na DevSwap', requirement: 'Sempre disponível' },
                  'Promessa': { icon: '⭐', description: 'Primeiros projetos entregues com sucesso', requirement: 'Completar 3 projetos' },
                  'Expert': { icon: '🔥', description: 'Desenvolvedor experiente e confiável', requirement: 'Completar 20 projetos + avaliação 4.5+' },
                  'Lobo Solitário': { icon: '👑', description: 'Trabalho independente de alta qualidade', requirement: 'Completar 50 projetos sozinho' },
                  'Relâmpago': { icon: '⚡', description: 'Entregas rápidas e eficientes', requirement: '5 entregues antes do prazo' },
                  'Mestre de Stack': { icon: '📚', description: 'Domínio de múltiplas tecnologias', requirement: 'Projetos em 5+ tecnologias diferentes' },
                  'Mentor': { icon: '👥', description: 'Ajuda outros desenvolvedores', requirement: 'Ajudar 10 devs + avaliação 4.8+' },
                  'Perfeccionista': { icon: '🏆', description: 'Qualidade excepcional nas entregas', requirement: '30 projetos sem revisões' },
                  'Foguete': { icon: '🚀', description: 'Crescimento rápido na plataforma', requirement: 'Alcançar 10.000 XP em 30 dias' },
                  'Code Master': { icon: '💻', description: 'Maestria em programação', requirement: '100 projetos completos' },
                  'Linux Wizard': { icon: '🐧', description: 'Especialista em sistemas Linux', requirement: '20 projetos com Linux/Backend' },
                  'Bug Hunter': { icon: '🐛', description: 'Habilidade em encontrar e corrigir bugs', requirement: '50 bugs resolvidos' },
                  'FullStack': { icon: '💻', description: 'Competência completa frontend e backend', requirement: '25 projetos fullstack' },
                  'DB Architect': { icon: '🗄️', description: 'Especialista em banco de dados', requirement: '30 projetos com DB complexo' },
                  'Cloud Guru': { icon: '☁️', description: 'Maestria em serviços cloud', requirement: '20 projetos em AWS/Azure/GCP' },
                  'Git God': { icon: '🔧', description: 'Controle de versão exemplar', requirement: '200+ commits em projetos' },
                  'Veterano': { icon: '🎖️', description: 'Membro antigo e ativo', requirement: '1+ ano na plataforma' },
                  'Comunitário': { icon: '❤️', description: 'Contribuições para a comunidade', requirement: '100+ interações úteis' },
                  'AI Specialist': { icon: '🤖', description: 'Especialista em Inteligência Artificial', requirement: '15 projetos com IA/ML' },
                  'Segurança': { icon: '🛡️', description: 'Foco em segurança da informação', requirement: '20 projetos com foco em segurança' },
                  'Maintainer': { icon: '🔨', description: 'Manutenção de código legado', requirement: '25 projetos de manutenção' },
                  'Designer': { icon: '🎨', description: 'Habilidades de design excepcionais', requirement: '30 projetos com UI/UX' },
                  'Mobile Dev': { icon: '📱', description: 'Especialista em desenvolvimento mobile', requirement: '20 projetos iOS/Android' },
                  'Data Scientist': { icon: '📊', description: 'Análise e ciência de dados', requirement: '15 projetos com Data Science' },
                }[badgeName as keyof typeof badgeInfo] || { icon: '🎖️', description: 'Badge desconhecida', requirement: 'Requisito desconhecido' }
                
                const isUnlocked = progress.current >= 100
                const isActive = userBadges.includes(badgeName)
                
                return (
                  <motion.div
                    key={badgeName}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + index * 0.02 }}
                    className={`p-4 rounded-lg border transition-all cursor-pointer group relative ${
                      isUnlocked 
                        ? isActive 
                          ? 'bg-gradient-to-br from-success/10 to-success/5 border-success/[0.20]' 
                          : 'bg-gradient-to-br from-accent/10 to-accent/5 border-accent/[0.15] hover:border-accent/[0.25]'
                        : 'bg-primary-dark/20 border-primary/[0.08] opacity-60'
                    }`}
                    onClick={() => setSelectedBadge(badgeName)}
                  >
                    {isUnlocked && isActive && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl mb-2 transition-transform ${
                        isUnlocked 
                          ? 'bg-gradient-to-br from-accent/20 to-accent/10 group-hover:scale-110' 
                          : 'bg-primary-dark/30 grayscale'
                      }`}>
                        {badgeInfo.icon}
                      </div>
                      <span className="text-xs text-text text-center font-medium leading-tight mb-1">{badgeName}</span>
                      <div className="w-full text-center">
                        <div className={`text-[9px] font-medium truncate ${
                          isUnlocked ? 'text-accent' : 'text-primary'
                        }`}>
                          {isUnlocked ? 'Desbloqueada' : `${progress.current}%`}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Badge Progress Modal */}
          {selectedBadge && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedBadge(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-surface border border-primary/[0.12] rounded-xl p-6 max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-text flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-2xl">
                      {({
                        'Iniciante': '🌱', 'Promessa': '⭐', 'Expert': '🔥', 'Lobo Solitário': '👑', 'Relâmpago': '⚡',
                        'Mestre de Stack': '📚', 'Mentor': '👥', 'Perfeccionista': '🏆', 'Foguete': '🚀',
                        'Code Master': '💻', 'Linux Wizard': '🐧', 'Bug Hunter': '🐛', 'FullStack': '💻',
                        'DB Architect': '🗄️', 'Cloud Guru': '☁️', 'Git God': '🔧', 'Veterano': '🎖️',
                        'Comunitário': '❤️', 'AI Specialist': '🤖', 'Segurança': '🛡️',
                        'Maintainer': '🔨', 'Designer': '🎨', 'Mobile Dev': '📱', 'Data Scientist': '📊'
                      }[selectedBadge] || '🎖️')}
                    </div>
                    {selectedBadge}
                  </h3>
                  <button
                    onClick={() => setSelectedBadge(null)}
                    className="text-text-secondary hover:text-text transition-colors"
                  >
                    <X size={20} strokeWidth={2} />
                  </button>
                </div>
                
                {(() => {
                  const badgeInfo = {
                    'Iniciante': { description: 'Você começou sua jornada na DevSwap', requirement: 'Sempre disponível' },
                    'Promessa': { description: 'Primeiros projetos entregues com sucesso', requirement: 'Completar 3 projetos' },
                    'Expert': { description: 'Desenvolvedor experiente e confiável', requirement: 'Completar 20 projetos + avaliação 4.5+' },
                    'Lobo Solitário': { description: 'Trabalho independente de alta qualidade', requirement: 'Completar 50 projetos sozinho' },
                    'Relâmpago': { description: 'Entregas rápidas e eficientes', requirement: '5 entregues antes do prazo' },
                    'Mestre de Stack': { description: 'Domínio de múltiplas tecnologias', requirement: 'Projetos em 5+ tecnologias diferentes' },
                    'Mentor': { description: 'Ajuda outros desenvolvedores', requirement: 'Ajudar 10 devs + avaliação 4.8+' },
                    'Perfeccionista': { description: 'Qualidade excepcional nas entregas', requirement: '30 projetos sem revisões' },
                    'Foguete': { description: 'Crescimento rápido na plataforma', requirement: 'Alcançar 10.000 XP em 30 dias' },
                    'Code Master': { description: 'Maestria em programação', requirement: '100 projetos completos' },
                    'Linux Wizard': { description: 'Especialista em sistemas Linux', requirement: '20 projetos com Linux/Backend' },
                    'Bug Hunter': { description: 'Habilidade em encontrar e corrigir bugs', requirement: '50 bugs resolvidos' },
                    'FullStack': { description: 'Competência completa frontend e backend', requirement: '25 projetos fullstack' },
                    'DB Architect': { description: 'Especialista em banco de dados', requirement: '30 projetos com DB complexo' },
                    'Cloud Guru': { description: 'Maestria em serviços cloud', requirement: '20 projetos em AWS/Azure/GCP' },
                    'Git God': { description: 'Controle de versão exemplar', requirement: '200+ commits em projetos' },
                    'Veterano': { description: 'Membro antigo e ativo', requirement: '1+ ano na plataforma' },
                    'Comunitário': { description: 'Contribuições para a comunidade', requirement: '100+ interações úteis' },
                    'AI Specialist': { description: 'Especialista em Inteligência Artificial', requirement: '15 projetos com IA/ML' },
                    'Segurança': { description: 'Foco em segurança da informação', requirement: '20 projetos com foco em segurança' },
                    'Maintainer': { description: 'Manutenção de código legado', requirement: '25 projetos de manutenção' },
                    'Designer': { description: 'Habilidades de design excepcionais', requirement: '30 projetos com UI/UX' },
                    'Mobile Dev': { description: 'Especialista em desenvolvimento mobile', requirement: '20 projetos iOS/Android' },
                    'Data Scientist': { description: 'Análise e ciência de dados', requirement: '15 projetos com Data Science' },
                  }[selectedBadge as keyof typeof badgeInfo] || { description: 'Badge desconhecida', requirement: 'Requisito desconhecido' }
                  
                  const progress = getBadgeProgress(selectedBadge)
                  
                  return (
                    <div className="space-y-4">
                      <p className="text-text text-sm leading-relaxed">{badgeInfo.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-text-secondary">Requisito:</span>
                          <span className="text-primary font-medium">{badgeInfo.requirement}</span>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-text-secondary">Progresso:</span>
                            <span className="text-primary font-medium">{progress.current}%</span>
                          </div>
                          <div className="h-2 bg-primary-dark/60 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress.current}%` }}
                              transition={{ duration: 1, ease: 'easeOut' }}
                              className="h-full bg-gradient-to-r from-primary to-accent"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t border-primary/[0.08]">
                        <p className="text-xs text-text-secondary">
                          {progress.current >= 100 
                            ? '✅ Badge desbloqueada! Você pode ativá-la na seção "Minhas Badges".'
                            : `Continue progredindo para desbloquear esta badge. ${progress.required - progress.current}% restante.`
                          }
                        </p>
                      </div>
                    </div>
                  )
                })()}
              </motion.div>
            </motion.div>
          )}
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Password Change */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            className="bg-surface/40 backdrop-blur-sm border border-primary/[0.06] rounded-xl p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text mb-2 flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Lock size={16} strokeWidth={2} className="text-primary" />
                </div>
                Alterar Senha
              </h3>
              <p className="text-text-secondary text-sm">Mantenha sua conta segura atualizando sua senha regularmente</p>
            </div>
            
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-text text-sm font-medium mb-2">Senha Atual</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all pr-12"
                    placeholder="Digite sua senha atual"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-text text-sm font-medium mb-2">Nova Senha</label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all pr-12"
                      placeholder="Nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary transition-colors"
                    >
                      {showNewPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-text text-sm font-medium mb-2">Confirmar</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all pr-12"
                      placeholder="Confirme a nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
                    </button>
                  </div>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-primary-dark font-semibold rounded-lg transition-all text-sm shadow-lg shadow-primary/20 hover:shadow-primary/30"
              >
                <div className="flex items-center gap-2">
                  <Lock size={16} strokeWidth={2} />
                  Atualizar Senha
                </div>
              </motion.button>
            </form>
          </motion.div>

          {/* Danger Zone */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-danger/[0.04] to-danger/[0.02] backdrop-blur-sm border border-danger/[0.15] rounded-xl p-6"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-danger mb-2 flex items-center gap-3">
                <div className="w-8 h-8 bg-danger/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle size={16} strokeWidth={2} className="text-danger" />
                </div>
                Zona de Perigo
              </h3>
              <p className="text-text-secondary text-sm">Ações irreversíveis que afetarão sua conta permanentemente</p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-danger/[0.05] border border-danger/[0.1] rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Trash2 className="text-danger mt-0.5" size={18} strokeWidth={2} />
                  <div className="flex-1">
                    <h4 className="font-semibold text-text mb-1">Excluir Conta</h4>
                    <p className="text-text-secondary text-sm mb-3">
                      Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão removidos permanentemente da plataforma.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={handleDeleteAccount}
                      className="px-4 py-2.5 bg-gradient-to-r from-danger to-danger/90 text-white font-medium rounded-lg transition-all text-sm shadow-lg shadow-danger/20 hover:shadow-danger/30"
                    >
                      <div className="flex items-center gap-2">
                        <Trash2 size={14} strokeWidth={2} />
                        Excluir Minha Conta
                      </div>
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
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
