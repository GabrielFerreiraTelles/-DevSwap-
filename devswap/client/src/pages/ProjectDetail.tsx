import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, Users, CheckCircle2, X, Send, Zap, File, Download, DollarSign, Target, Star, User } from 'lucide-react'
import axios from 'axios'
import { Project } from '../types'
import RatingModal from '../components/RatingModal'
import UserProfile from '../components/UserProfile'

const ProjectDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applyMessage, setApplyMessage] = useState('')
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [ratingTarget, setRatingTarget] = useState<{ userId: number; userName: string } | null>(null)
  const [hasRated, setHasRated] = useState(false)
  const [showOwnerProfile, setShowOwnerProfile] = useState(false)
  const [ownerName, setOwnerName] = useState<string>('')
  const [ownerAvatar, setOwnerAvatar] = useState<string>('')
  const currentUserId = 1 // Mock current user ID

  useEffect(() => {
    if (id) {
      fetchProject(id)
    }
  }, [id])

  const fetchProject = async (projectId: string) => {
    try {
      const response = await axios.get(`/api/projects/${projectId}`)
      setProject(response.data)
      
      // Fetch owner information
      if (response.data.ownerId) {
        try {
          const ownerResponse = await axios.get(`/api/users/${response.data.ownerId}`)
          setOwnerName(ownerResponse.data.name)
          setOwnerAvatar(ownerResponse.data.avatar || '')
        } catch (error) {
          console.error('Error fetching owner:', error)
          setOwnerName(`Usuário ${response.data.ownerId}`)
        }
      }
      
      // Check if user has already rated this project
      if (response.data.status === 'completed' && response.data.selectedCandidateId) {
        try {
          const ratingsResponse = await axios.get(`/api/ratings/project/${projectId}`)
          const userRating = ratingsResponse.data.find((r: any) => r.raterId === currentUserId)
          setHasRated(!!userRating)
        } catch (error) {
          console.error('Error checking ratings:', error)
        }
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching project:', error)
      setLoading(false)
    }
  }

  const handleCompleteProject = async () => {
    if (!project) return

    try {
      const response = await axios.put(`/api/projects/${project.id}`, {
        status: 'completed',
      })
      
      if (response.data.canRate) {
        // Determine who to rate
        const isOwner = project.ownerId === currentUserId
        const otherUserId = isOwner ? project.selectedCandidateId : project.ownerId
        
        // Fetch other user's name
        try {
          const userResponse = await axios.get(`/api/users/${otherUserId}`)
          setRatingTarget({
            userId: otherUserId!,
            userName: userResponse.data.name,
          })
          setShowRatingModal(true)
        } catch (error) {
          console.error('Error fetching user:', error)
          setRatingTarget({
            userId: otherUserId!,
            userName: `Usuário ${otherUserId}`,
          })
          setShowRatingModal(true)
        }
      }
      
      fetchProject(project.id.toString())
    } catch (error) {
      console.error('Error completing project:', error)
      alert('Erro ao marcar projeto como concluído.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary text-lg">Projeto não encontrado</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-6 py-3 bg-primary text-primary-dark font-semibold rounded-lg hover:bg-primary/90 transition-all"
        >
          Voltar para Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-text-secondary hover:text-text transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Voltar</span>
      </motion.button>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
      >
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-4xl font-bold text-text">{project.title}</h1>
              {project.urgent && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-3 py-1 bg-accent/20 text-accent border border-accent/40 rounded-full text-sm font-bold flex items-center gap-2"
                >
                  <Zap size={16} />
                  URGENTE
                </motion.span>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-text-secondary mb-4">
              <div className="flex items-center gap-2">
                <Calendar size={18} />
                <span>Publicado em {new Date(project.createdAt).toLocaleDateString('pt-BR')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={18} />
                <span>Prazo: {project.deadline} dias</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={18} />
                <span>{project.candidates?.length || 0} candidatos</span>
              </div>
            </div>
            
            {/* Project Owner */}
            {project.ownerId && (
              <motion.div
                whileHover={{ scale: 1.02 }}
                onClick={() => {
                  setShowOwnerProfile(true)
                }}
                className="flex items-center gap-3 p-3 bg-primary-dark/30 border border-primary/20 rounded-lg cursor-pointer hover:bg-primary-dark/50 transition-all max-w-fit"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-bold text-primary-dark overflow-hidden">
                  {ownerAvatar && (ownerAvatar.startsWith('data:') || ownerAvatar.startsWith('http')) ? (
                    <img
                      src={ownerAvatar}
                      alt={ownerName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        const parent = target.parentElement
                        if (parent) {
                          parent.innerHTML = ownerName.charAt(0)
                        }
                      }}
                    />
                  ) : (
                    <span>{ownerName.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Publicado por</p>
                  <p className="text-sm font-semibold text-text flex items-center gap-2">
                    {ownerName || `Usuário ${project.ownerId}`}
                    <User size={14} className="text-primary" />
                  </p>
                </div>
              </motion.div>
            )}
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="text-right"
          >
            <div className="text-4xl font-bold text-success">
              R$ {project.budget.toLocaleString('pt-BR')}
            </div>
            {project.urgent && project.originalBudget && (
              <div className="text-sm text-text-secondary line-through mt-1">
                R$ {project.originalBudget.toLocaleString('pt-BR')}
              </div>
            )}
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-sm text-primary"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
      >
        <h2 className="text-2xl font-bold text-text mb-4">Descrição do Projeto</h2>
        <p className="text-text-secondary leading-relaxed whitespace-pre-line">
          {project.description}
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
      >
        <h2 className="text-2xl font-bold text-text mb-6">Requisitos Técnicos</h2>
        <div className="space-y-3">
          {project.technologies.map((tech) => (
            <div key={tech} className="flex items-center gap-3">
              <CheckCircle2 className="text-success" size={20} />
              <span className="text-text">{tech}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Milestones Section */}
      {project.milestones && project.milestones.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold text-text mb-6 flex items-center gap-2">
            <Target size={24} />
            Milestones de Pagamento
          </h2>
          <div className="space-y-4">
            {project.milestones.map((milestone, index) => (
              <div
                key={milestone.id || index}
                className="p-4 bg-primary-dark/30 border border-primary/10 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-text">{milestone.name}</h3>
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-full text-sm font-medium">
                    {milestone.percentage}%
                  </span>
                </div>
                <p className="text-text-secondary mb-3">{milestone.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-success">
                    <DollarSign size={18} />
                    <span className="font-semibold">R$ {milestone.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-accent">
                    <Clock size={16} />
                    <span className="text-sm font-medium">{milestone.deadline} dias para entrega</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Attachments Section */}
      {project.attachments && project.attachments.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold text-text mb-6 flex items-center gap-2">
            <File size={24} />
            Anexos do Projeto
          </h2>
          <div className="space-y-3">
            {project.attachments.map((attachment, index) => (
              <div
                key={attachment.id || index}
                className="flex items-center justify-between p-4 bg-primary-dark/30 border border-primary/10 rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1">
                  <File size={20} className="text-primary" />
                  <div className="flex-1">
                    <p className="text-text font-medium">{attachment.fileName}</p>
                    <p className="text-text-secondary text-sm">
                      {attachment.fileType} • {(attachment.fileSize / 1024).toFixed(1)} KB
                    </p>
                  </div>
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
                  className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-primary hover:bg-primary/20 transition-colors flex items-center gap-2"
                >
                  <Download size={18} />
                  Download
                </motion.button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Candidates Section - Only show if user is project owner */}
      {project.ownerId === 1 && project.candidates && project.candidates.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold text-text mb-6">Candidatos ({project.candidates.length})</h2>
          <div className="space-y-4">
            {project.candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="p-4 bg-primary-dark/30 border border-primary/10 rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-lg font-bold text-primary-dark">
                      {candidate.userId}
                    </div>
                    <div>
                      <h4 className="font-semibold text-text">Usuário {candidate.userId}</h4>
                      <p className="text-text-secondary text-sm">
                        Candidatou-se em {new Date(candidate.appliedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  {candidate.status === 'pending' ? (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    onClick={async () => {
                      try {
                        // Accept candidate and create conversation
                        const response = await axios.post(`/api/projects/${project.id}/accept-candidate`, {
                          candidateId: candidate.userId,
                        })
                        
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
                      className="px-6 py-2 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all"
                    >
                      Aceitar
                    </motion.button>
                  ) : candidate.status === 'accepted' ? (
                    <span className="px-4 py-2 bg-success/20 text-success border border-success/30 rounded-lg text-sm font-medium">
                      Aceito
                    </span>
                  ) : (
                    <span className="px-4 py-2 bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg text-sm font-medium">
                      Rejeitado
                    </span>
                  )}
                </div>

                {/* Candidate Message */}
                {candidate.message && (
                  <div className="mt-3 p-3 bg-primary-dark/50 border border-primary/10 rounded-lg">
                    <p className="text-sm text-text-secondary mb-1">Mensagem do candidato:</p>
                    <p className="text-text">{candidate.message}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex gap-4"
      >
        {project.ownerId !== currentUserId && project.status === 'open' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowApplyModal(true)}
            className="flex-1 px-6 py-4 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all"
          >
            Candidatar-se ao Projeto
          </motion.button>
        )}
        
        {/* Complete Project Button - Only for owner or developer when project is in-progress */}
        {(project.status === 'in-progress' && 
          (project.ownerId === currentUserId || project.selectedCandidateId === currentUserId)) && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCompleteProject}
            className="flex-1 px-6 py-4 bg-success text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={20} />
            Marcar como Concluído
          </motion.button>
        )}
        
        {/* Rate Button - Show if project is completed and user hasn't rated yet */}
        {project.status === 'completed' && !hasRated && 
         (project.ownerId === currentUserId || project.selectedCandidateId === currentUserId) && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={async () => {
              const isOwner = project.ownerId === currentUserId
              const otherUserId = isOwner ? project.selectedCandidateId : project.ownerId
              
              try {
                const userResponse = await axios.get(`/api/users/${otherUserId}`)
                setRatingTarget({
                  userId: otherUserId!,
                  userName: userResponse.data.name,
                })
                setShowRatingModal(true)
              } catch (error) {
                console.error('Error fetching user:', error)
                setRatingTarget({
                  userId: otherUserId!,
                  userName: `Usuário ${otherUserId}`,
                })
                setShowRatingModal(true)
              }
            }}
            className="flex-1 px-6 py-4 bg-accent text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Star size={20} />
            Avaliar Projeto
          </motion.button>
        )}
      </motion.div>

      {/* Rating Modal */}
      {showRatingModal && ratingTarget && project && (
        <RatingModal
          isOpen={showRatingModal}
          onClose={() => {
            setShowRatingModal(false)
            setRatingTarget(null)
          }}
          onSave={() => {
            setHasRated(true)
            fetchProject(project.id.toString())
          }}
          projectId={project.id}
          projectTitle={project.title}
          raterId={currentUserId}
          raterName="Você" // Will be fetched from API
          ratedUserId={ratingTarget.userId}
          ratedUserName={ratingTarget.userName}
        />
      )}

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowApplyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-primary-dark border border-primary/20 rounded-xl p-6 max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-text">Candidatar-se ao Projeto</h3>
                <button
                  onClick={() => setShowApplyModal(false)}
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <p className="text-text-secondary mb-4">
                Deseja se candidatar ao projeto <strong>{project.title}</strong>?
              </p>

              <label className="block mb-2 text-text-secondary">
                Mensagem (opcional):
              </label>
              <textarea
                value={applyMessage}
                onChange={(e) => setApplyMessage(e.target.value)}
                placeholder="Conte um pouco sobre você e por que você é a pessoa certa para este projeto..."
                className="w-full px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text placeholder-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 mb-4 min-h-[120px]"
              />

              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowApplyModal(false)
                    setApplyMessage('')
                  }}
                  className="px-6 py-3 border border-primary/20 rounded-lg text-text hover:bg-primary/10 transition-colors"
                >
                  Cancelar
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={async () => {
                    try {
                      await axios.post(`/api/projects/${project.id}/apply`, {
                        userId: currentUserId,
                        message: applyMessage.trim() || undefined,
                      })
                      alert('Candidatura enviada com sucesso!')
                      setShowApplyModal(false)
                      setApplyMessage('')
                      fetchProject(id!)
                    } catch (error: any) {
                      console.error('Error applying to project:', error)
                      alert(error.response?.data?.error || 'Erro ao se candidatar')
                    }
                  }}
                  className="px-6 py-3 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <Send size={18} />
                  Enviar Candidatura
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Owner Profile Modal */}
      {showOwnerProfile && project.ownerId && (
        <UserProfile
          userId={project.ownerId}
          onClose={() => {
            setShowOwnerProfile(false)
          }}
        />
      )}
    </div>
  )
}

export default ProjectDetail
