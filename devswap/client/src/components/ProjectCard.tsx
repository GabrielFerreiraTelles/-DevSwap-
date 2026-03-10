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
      open: { label: 'Aberto', color: 'bg-success/15 text-success border-success/20' },
      'in-progress': { label: 'Em Andamento', color: 'bg-warning/15 text-warning border-warning/20' },
      completed: { label: 'Concluído', color: 'bg-primary/15 text-primary border-primary/20' },
      cancelled: { label: 'Cancelado', color: 'bg-danger/15 text-danger border-danger/20' },
    }
    const config = statusConfig[project.status] || statusConfig.open
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    )
  }

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        onClick={() => navigate(`/project/${project.id}`)}
        className="bg-surface/70 border border-primary/[0.08] rounded-xl p-5 cursor-pointer hover:border-primary/20 hover:shadow-card-hover transition-all duration-300 group h-full flex flex-col"
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 pr-3">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-base font-semibold text-text group-hover:text-primary transition-colors duration-200 line-clamp-2">
                {project.title}
              </h3>
              {project.urgent && (
                <span className="px-2 py-0.5 bg-warning/10 text-warning border border-warning/20 rounded-full text-[10px] font-bold flex items-center gap-1 uppercase tracking-wide">
                  <Zap size={10} />
                  Urgente
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {getStatusBadge()}
              {project.attachments && project.attachments.length > 0 && (
                <span className="px-2 py-0.5 bg-primary/[0.06] border border-primary/[0.1] rounded-full text-[10px] text-primary/70 flex items-center gap-1">
                  <File size={10} />
                  {project.attachments.length}
                </span>
              )}
              {project.milestones && project.milestones.length > 0 && (
                <span className="px-2 py-0.5 bg-accent/[0.06] border border-accent/[0.1] rounded-full text-[10px] text-accent/70">
                  {project.milestones.length} milestone{project.milestones.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-success whitespace-nowrap">
              R$ {project.budget.toLocaleString('pt-BR')}
            </div>
            {project.urgent && project.originalBudget && (
              <span className="text-[10px] text-text-secondary line-through">
                R$ {project.originalBudget.toLocaleString('pt-BR')}
              </span>
            )}
          </div>
        </div>

        <p className="text-text-secondary text-sm mb-4 line-clamp-2 flex-1 leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-primary/[0.06] border border-primary/[0.08] rounded-md text-[11px] text-primary/80 font-medium"
            >
              {tag}
            </span>
          ))}
          {project.tags.length > 3 && (
            <span className="px-2 py-0.5 bg-primary/[0.04] rounded-md text-[11px] text-text-secondary">
              +{project.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-primary/[0.06]">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowOwnerProfile(true)
              }}
              className="flex items-center gap-1 text-text-secondary hover:text-primary transition-colors text-xs"
            >
              <User size={12} strokeWidth={1.5} />
              <span>{project.ownerId}</span>
            </button>
            <div className="flex items-center gap-1 text-text-secondary text-xs">
              <Clock size={12} strokeWidth={1.5} />
              <span>{formatDate(project.createdAt)}</span>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/project/${project.id}`)
            }}
            className="px-3 py-1.5 bg-primary/10 text-primary font-medium rounded-lg hover:bg-primary/20 transition-all duration-200 text-xs border border-primary/[0.12]"
          >
            Ver Detalhes
          </motion.button>
        </div>
      </motion.div>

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
