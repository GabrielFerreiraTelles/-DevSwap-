import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Clock, DollarSign, Zap, File, User } from 'lucide-react'
import { Project } from '../types'
import { useState } from 'react'
import UserProfile from './UserProfile'

interface ProjectCardProps {
  project: Project
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const navigate = useNavigate()
  const [showOwnerProfile, setShowOwnerProfile] = useState(false)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return 'Hoje'
    if (diffDays === 2) return 'Ontem'
    if (diffDays <= 7) return `${diffDays - 1} dias atrás`
    return date.toLocaleDateString('pt-BR')
  }

  const getStatusBadge = () => {
    const statusConfig = {
      open: { label: 'Aberto', color: 'bg-success/20 text-success border-success/30' },
      'in-progress': { label: 'Em Andamento', color: 'bg-accent/20 text-accent border-accent/30' },
      completed: { label: 'Concluído', color: 'bg-primary/20 text-primary border-primary/30' },
      cancelled: { label: 'Cancelado', color: 'bg-red-500/20 text-red-500 border-red-500/30' },
    }
    const config = statusConfig[project.status] || statusConfig.open
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    )
  }

  return (
    <>
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      onClick={() => navigate(`/project/${project.id}`)}
      className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-5 lg:p-6 cursor-pointer hover:border-primary/40 transition-all group h-full flex flex-col"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 pr-2">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg lg:text-xl font-bold text-text group-hover:text-primary transition-colors line-clamp-2">
              {project.title}
            </h3>
            {project.urgent && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-2 py-1 bg-accent/20 text-accent border border-accent/40 rounded-full text-xs font-bold flex items-center gap-1"
                title="Projeto Urgente"
              >
                <Zap size={12} />
                URGENTE
              </motion.span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {getStatusBadge()}
            {project.attachments && project.attachments.length > 0 && (
              <span className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs text-primary flex items-center gap-1">
                <File size={12} />
                {project.attachments.length} arquivo{project.attachments.length > 1 ? 's' : ''}
              </span>
            )}
            {project.milestones && project.milestones.length > 0 && (
              <span className="px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs text-purple-400">
                {project.milestones.length} milestone{project.milestones.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="text-xl lg:text-2xl font-bold text-success whitespace-nowrap"
        >
          R$ {project.budget.toLocaleString('pt-BR')}
          {project.urgent && project.originalBudget && (
            <span className="text-xs text-text-secondary line-through block">
              R$ {project.originalBudget.toLocaleString('pt-BR')}
            </span>
          )}
        </motion.div>
      </div>

      <p className="text-text-secondary text-sm mb-4 line-clamp-3 flex-1">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {project.tags.slice(0, 3).map((tag) => (
          <motion.span
            key={tag}
            whileHover={{ scale: 1.05 }}
            className="px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs text-primary"
          >
            {tag}
          </motion.span>
        ))}
        {project.tags.length > 3 && (
          <span className="px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs text-text-secondary">
            +{project.tags.length - 3}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-primary/10">
        <div className="flex items-center gap-3 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation()
              setShowOwnerProfile(true)
            }}
            className="flex items-center gap-1 text-text-secondary hover:text-primary transition-colors text-xs lg:text-sm"
            title="Ver perfil do autor"
          >
            <User size={14} />
            <span>Por {project.ownerId}</span>
          </motion.button>
          <div className="flex items-center gap-2 text-text-secondary text-xs lg:text-sm">
            <Clock size={14} />
            <span>{formatDate(project.createdAt)}</span>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/project/${project.id}`)
          }}
          className="px-3 lg:px-4 py-1.5 lg:py-2 bg-primary text-primary-dark font-semibold rounded-lg hover:bg-primary/90 transition-all text-sm"
        >
          Ver Detalhes
        </motion.button>
      </div>
    </motion.div>

    {/* Owner Profile Modal */}
    {showOwnerProfile && (
      <UserProfile
        userId={project.ownerId}
        onClose={() => setShowOwnerProfile(false)}
      />
    )}
    </>
  )
}

export default ProjectCard
