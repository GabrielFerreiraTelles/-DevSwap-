import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Briefcase, MessageCircle, User, Send, Power, DollarSign, Calendar, Clock, CheckCircle2, Code, Zap, File, Target, Download } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Project } from '../types'
import UserProfile from '../components/UserProfile'

const MyProjects = () => {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [viewMode, setViewMode] = useState<'posted' | 'accepted'>('posted')
  const [loading, setLoading] = useState(true)
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [viewingUserId, setViewingUserId] = useState<number | null>(null)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [messageToCandidate, setMessageToCandidate] = useState<{ userId: number; projectId: number } | null>(null)
  const [messageContent, setMessageContent] = useState('')
  const [userNames, setUserNames] = useState<{ [key: number]: string }>({})

  const currentUserId = 1 // Mock current user ID

  useEffect(() => {
    fetchProjects()
    setSelectedProject(null) // Reset selection when switching modes
  }, [viewMode])

  const fetchUserNames = async (userIds: number[]) => {
    const uniqueUserIds = [...new Set(userIds)]
    const names: { [key: number]: string } = {}
    
    // Fetch all user names in parallel
    await Promise.all(
      uniqueUserIds.map(async (userId) => {
        try {
          const response = await axios.get(`/api/users/${userId}`)
          names[userId] = response.data.name
        } catch (error) {
          console.error(`Error fetching user ${userId}:`, error)
          names[userId] = `Usuário ${userId}` // Fallback
        }
      })
    )
    
    setUserNames(prev => ({ ...prev, ...names }))
  }

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/projects')
      const allProjects = response.data

      let filteredProjects: Project[]
      if (viewMode === 'posted') {
        // Projetos que o usuário postou
        filteredProjects = allProjects.filter((p: Project) => p.ownerId === currentUserId)
      } else {
        // Projetos que o usuário aceitou e está trabalhando
        filteredProjects = allProjects.filter(
          (p: Project) => p.status === 'in-progress' && p.selectedCandidateId === currentUserId
        )
      }
      
      setProjects(filteredProjects)
      
      // Select first project if available
      if (filteredProjects.length > 0 && !selectedProject) {
        setSelectedProject(filteredProjects[0])
      }
      
      // Fetch user names for all candidates
      const candidateUserIds: number[] = []
      filteredProjects.forEach((project: Project) => {
        if (project.candidates) {
          project.candidates.forEach((candidate) => {
            candidateUserIds.push(candidate.userId)
          })
        }
      })
      
      if (candidateUserIds.length > 0) {
        await fetchUserNames(candidateUserIds)
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching projects:', error)
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!messageToCandidate || !messageContent.trim()) return

    try {
      // Find or create conversation
      const conversationsResponse = await axios.get('/api/messages/conversations')
      const conversations = conversationsResponse.data

      let conversation = conversations.find(
        (c: any) => c.projectId === selectedProject?.id && c.otherUserId === messageToCandidate.userId
      )

      if (!conversation) {
                        // Create conversation if it doesn't exist
                        const project = projects.find(p => p.id === messageToCandidate.projectId)
                        if (project) {
                          const convResponse = await axios.post('/api/messages/create-conversation', {
                            projectId: project.id,
                            projectTitle: project.title,
                            candidateId: messageToCandidate.userId,
                            deadline: project.deadline,
                          })
                          conversation = convResponse.data
                        }
                      }

      // Send message
      await axios.post('/api/messages', {
        conversationId: conversation?.id || 1,
        receiverId: messageToCandidate.userId,
        content: messageContent,
      })

      setShowMessageModal(false)
      setMessageContent('')
      setMessageToCandidate(null)
      navigate('/messages')
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text mb-2">Meus Projetos</h1>
          <p className="text-text-secondary">Gerencie seus projetos e candidatos</p>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center gap-4 bg-surface/40 border border-primary/[0.06] rounded-xl p-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewMode('posted')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              viewMode === 'posted'
                ? 'bg-gradient-primary text-primary-dark shadow-lg'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            <Briefcase size={20} />
            Projetos Postados
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewMode('accepted')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              viewMode === 'accepted'
                ? 'bg-gradient-primary text-primary-dark shadow-lg'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            <Power size={20} />
            Trabalhando
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects List */}
        <div className="lg:col-span-1 space-y-4">
          {projects.length === 0 ? (
            <div className="bg-surface/40 border border-primary/[0.06] rounded-xl p-8 text-center">
              <Briefcase className="mx-auto mb-4 text-text-secondary opacity-50" size={48} />
              <p className="text-text-secondary">
                {viewMode === 'posted'
                  ? 'Você ainda não postou nenhum projeto'
                  : 'Você não está trabalhando em nenhum projeto no momento'}
              </p>
            </div>
          ) : (
            projects.map((project) => (
              <motion.div
                key={project.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedProject(project)}
                className={`p-4 rounded-xl cursor-pointer transition-all border ${
                  selectedProject?.id === project.id
                    ? 'bg-primary/20 border-primary/20'
                    : 'bg-primary-dark/50 border-primary/[0.08] hover:border-primary/20'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold text-text">{project.title}</h3>
                  {project.urgent && (
                    <span className="px-2 py-0.5 bg-warning/10 text-warning border border-warning/15 rounded-full text-xs font-bold flex items-center gap-1">
                      <Zap size={10} />
                      URGENTE
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-sm text-text-secondary">
                    <span className="px-2 py-1 bg-primary/[0.08] rounded text-primary text-xs">
                      {project.status === 'open' ? 'Aberto' : project.status === 'in-progress' ? 'Em Andamento' : 'Concluído'}
                    </span>
                    {project.candidates && project.candidates.length > 0 && (
                      <span className="flex items-center gap-1 text-xs">
                        <User size={14} />
                        {project.candidates.length} candidatos
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <DollarSign size={12} className="text-green-400" />
                      R$ {project.budget.toLocaleString('pt-BR')}
                      {project.urgent && project.originalBudget && (
                        <span className="line-through text-text-secondary/70 ml-1">
                          R$ {project.originalBudget.toLocaleString('pt-BR')}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="text-blue-400" />
                      {project.deadline}d
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Project Details */}
        <div className="lg:col-span-2">
          {selectedProject ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface/40 border border-primary/[0.06] rounded-xl p-6 space-y-6"
            >
              {/* Project Header */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-base font-semibold text-text">{selectedProject.title}</h2>
                  {selectedProject.urgent && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="px-3 py-1 bg-warning/10 text-warning border border-warning/15 rounded-full text-sm font-bold flex items-center gap-2"
                    >
                      <Zap size={16} />
                      URGENTE
                    </motion.span>
                  )}
                </div>
                <p className="text-text-secondary mb-4">{selectedProject.description}</p>
                
                {/* Project Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-surface/40 border border-primary/[0.04] rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign size={18} className="text-green-400" />
                    <div>
                      <p className="text-xs text-text-secondary">Valor</p>
                      <p className="text-sm font-semibold text-text">
                        R$ {selectedProject.budget.toLocaleString('pt-BR')}
                        {selectedProject.urgent && selectedProject.originalBudget && (
                          <span className="text-xs text-text-secondary line-through block">
                            R$ {selectedProject.originalBudget.toLocaleString('pt-BR')}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={18} className="text-blue-400" />
                    <div>
                      <p className="text-xs text-text-secondary">Prazo</p>
                      <p className="text-sm font-semibold text-text">{selectedProject.deadline} dias</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-purple-400" />
                    <div>
                      <p className="text-xs text-text-secondary">Postado em</p>
                      <p className="text-sm font-semibold text-text">{new Date(selectedProject.createdAt).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase size={18} className="text-warning" />
                    <div>
                      <p className="text-xs text-text-secondary">Status</p>
                      <p className="text-sm font-semibold text-text">
                        {selectedProject.status === 'open' ? 'Aberto' : 
                         selectedProject.status === 'in-progress' ? 'Em Andamento' : 
                         selectedProject.status === 'completed' ? 'Concluído' : 'Cancelado'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Technologies */}
                {selectedProject.technologies && selectedProject.technologies.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-text-secondary mb-2">Tecnologias</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 bg-primary/[0.06] border border-primary/[0.08] rounded-full text-xs text-primary flex items-center gap-1"
                        >
                          <Code size={12} />
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Milestones */}
                {selectedProject.milestones && selectedProject.milestones.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2">
                      <Target size={16} />
                      Milestones de Pagamento
                    </h4>
                    <div className="space-y-2">
                      {selectedProject.milestones.map((milestone, index) => (
                        <div
                          key={milestone.id || index}
                          className="p-3 bg-surface/40 border border-primary/[0.04] rounded-lg"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-text">{milestone.name}</span>
                            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded text-xs">
                              {milestone.percentage}%
                            </span>
                          </div>
                          <p className="text-xs text-text-secondary mb-1">{milestone.description}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-success font-semibold">
                              R$ {milestone.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-warning">
                              <Clock size={12} />
                              <span>{milestone.deadline} dias</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attachments */}
                {selectedProject.attachments && selectedProject.attachments.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2">
                      <File size={16} />
                      Anexos ({selectedProject.attachments.length})
                    </h4>
                    <div className="space-y-2">
                      {selectedProject.attachments.map((attachment, index) => (
                        <div
                          key={attachment.id || index}
                          className="flex items-center justify-between p-2 bg-surface/40 border border-primary/[0.04] rounded-lg"
                        >
                          <div className="flex items-center gap-2 flex-1">
                            <File size={16} className="text-primary" />
                            <span className="text-sm text-text truncate">{attachment.fileName}</span>
                            <span className="text-xs text-text-secondary">
                              {(attachment.fileSize / 1024).toFixed(1)} KB
                            </span>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              const link = document.createElement('a')
                              link.href = attachment.fileUrl
                              link.download = attachment.fileName
                              link.target = '_blank'
                              document.body.appendChild(link)
                              link.click()
                              document.body.removeChild(link)
                            }}
                            className="p-1.5 text-primary hover:bg-primary/[0.08] rounded transition-colors"
                            title="Download"
                          >
                            <Download size={16} />
                          </motion.button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Candidates Section */}
              {viewMode === 'posted' && selectedProject.candidates && selectedProject.candidates.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold text-text mb-4">
                    Candidatos ({selectedProject.candidates.length})
                  </h3>
                  <div className="space-y-4">
                    {selectedProject.candidates.map((candidate) => (
                      <motion.div
                        key={candidate.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-surface/50 border border-primary/[0.06] rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-lg font-bold text-primary-dark">
                              {userNames[candidate.userId] 
                                ? userNames[candidate.userId].split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                                : candidate.userId}
                            </div>
                            <div>
                              <h4 className="font-semibold text-text">
                                {userNames[candidate.userId] || `Usuário ${candidate.userId}`}
                              </h4>
                              <p className="text-sm text-text-secondary">
                                Candidatou-se em {new Date(candidate.appliedAt).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => {
                                setViewingUserId(candidate.userId)
                                setShowUserProfile(true)
                              }}
                              className="p-2 text-text-secondary hover:text-primary transition-colors"
                              title="Ver perfil"
                            >
                              <User size={20} />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => {
                                setMessageToCandidate({ userId: candidate.userId, projectId: selectedProject.id })
                                setShowMessageModal(true)
                              }}
                              className="p-2 text-text-secondary hover:text-primary transition-colors"
                              title="Enviar mensagem"
                            >
                              <MessageCircle size={20} />
                            </motion.button>
                            {candidate.status === 'pending' && selectedProject.status === 'open' && (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={async () => {
                                  try {
                                    // Accept candidate and create conversation
                                    const response = await axios.post(`/api/projects/${selectedProject.id}/accept-candidate`, {
                                      candidateId: candidate.userId,
                                    })
                                    
                                    // Refresh projects
                                    fetchProjects()
                                    
                                    // Redirect to messages with the new conversation
                                    if (response.data.conversation) {
                                      navigate(`/messages?conversation=${response.data.conversation.id}`)
                                    } else {
                                      navigate('/messages')
                                    }
                                  } catch (error) {
                                    console.error('Error accepting candidate:', error)
                                    alert('Erro ao aceitar candidato')
                                  }
                                }}
                                className="px-4 py-2 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
                                title="Aceitar candidato"
                              >
                                <CheckCircle2 size={18} />
                                Aceitar
                              </motion.button>
                            )}
                            {candidate.status === 'accepted' && (
                              <span className="px-3 py-1 bg-success/20 text-success border border-success/30 rounded-lg text-xs font-medium">
                                Aceito
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Candidate Message */}
                        {candidate.message && (
                          <div className="mt-3 p-3 bg-primary-dark/50 border border-primary/[0.05] rounded-lg">
                            <p className="text-sm text-text-secondary mb-1">Mensagem do candidato:</p>
                            <p className="text-text">{candidate.message}</p>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {viewMode === 'posted' && (!selectedProject.candidates || selectedProject.candidates.length === 0) && (
                <div className="text-center py-8 text-text-secondary">
                  <User className="mx-auto mb-3 opacity-50" size={48} />
                  <p>Nenhum candidato ainda</p>
                </div>
              )}

              {viewMode === 'accepted' && (
                <div className="text-center py-8">
                  <p className="text-text-secondary">Você está trabalhando neste projeto</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/project/${selectedProject.id}`)}
                    className="mt-4 px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg"
                  >
                    Ver Detalhes do Projeto
                  </motion.button>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="bg-surface/40 border border-primary/[0.06] rounded-xl p-12 text-center">
              <Briefcase className="mx-auto mb-4 text-text-secondary opacity-50" size={64} />
              <p className="text-text-secondary">Selecione um projeto para ver os detalhes</p>
            </div>
          )}
        </div>
      </div>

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

      {/* Message Modal */}
      <AnimatePresence>
        {showMessageModal && messageToCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowMessageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-primary-dark border border-primary/[0.08] rounded-xl p-6 max-w-md w-full"
            >
              <h3 className="text-base font-semibold text-text mb-4">Enviar Mensagem</h3>
              <textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Digite sua mensagem..."
                className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 mb-4 min-h-[120px]"
              />
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowMessageModal(false)
                    setMessageContent('')
                    setMessageToCandidate(null)
                  }}
                  className="px-6 py-3 border border-primary/[0.08] rounded-lg text-text hover:bg-primary/[0.08] transition-colors"
                >
                  Cancelar
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  disabled={!messageContent.trim()}
                  className="px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Send size={18} />
                  Enviar
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MyProjects
