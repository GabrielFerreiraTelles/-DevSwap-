import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, X } from 'lucide-react'
import api from '../lib/api'
import BadgeCard from '../components/BadgeCard'
import ProjectCard from '../components/ProjectCard'
import PublishModal from '../components/PublishModal'
import { Project } from '../types'
import { usePublishModal } from '../hooks/usePublishModal'
import { useAuth } from '../hooks/useAuth'

const Dashboard = () => {
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [search, setSearch] = useState('')
  const [techFilter, setTechFilter] = useState('all')
  const [budgetFilter, setBudgetFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('open')
  const { isOpen: showModal, setIsOpen: setShowModal } = usePublishModal()
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    filterProjects()
  }, [projects, search, techFilter, budgetFilter, statusFilter])

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects')
      setProjects(response.data)
      setFilteredProjects(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching projects:', error)
      setLoading(false)
    }
  }

  const filterProjects = () => {
    let filtered = [...projects]

    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower) ||
          p.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      )
    }

    if (techFilter !== 'all') {
      filtered = filtered.filter((p) => p.technologies.includes(techFilter))
    }

    if (budgetFilter !== 'all') {
      const [min, max] = budgetFilter.split('-').map(Number)
      if (max) {
        filtered = filtered.filter((p) => p.budget >= min && p.budget <= max)
      } else {
        filtered = filtered.filter((p) => p.budget >= min)
      }
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter)
    }

    setFilteredProjects(filtered)
  }

  const handleProjectPublished = () => {
    fetchProjects()
    setShowModal(false)
  }

  const hasActiveFilters = search || techFilter !== 'all' || budgetFilter !== 'all' || statusFilter !== 'all'

  const selectClass = "px-3 py-2.5 bg-surface/60 border border-primary/[0.08] rounded-lg text-text text-sm focus:border-primary/25 focus:ring-1 focus:ring-primary/15 transition-all appearance-none cursor-pointer"

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-2"
      >
        <h1 className="text-2xl lg:text-3xl font-bold text-text mb-1 tracking-tight">Dashboard</h1>
        <p className="text-text-secondary text-sm">Encontre projetos incríveis e cresça sua carreira</p>
      </motion.div>

      {/* Badge Card */}
      <BadgeCard />

      {/* Search and Filters */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-surface/40 border border-primary/[0.06] rounded-xl p-4"
      >
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-text-secondary" size={16} strokeWidth={1.8} />
            <input
              type="text"
              placeholder="Buscar projetos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm placeholder-text-secondary focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all"
            />
          </div>

          <div className="flex gap-2 lg:gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowFilters(!showFilters)}
              className={`lg:hidden px-3 py-2.5 border rounded-lg text-sm flex items-center gap-2 transition-all ${showFilters ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-surface/60 border-primary/[0.08] text-text'
                }`}
            >
              <Filter size={14} strokeWidth={1.8} />
              Filtros
            </motion.button>

            <div className={`${showFilters ? 'flex' : 'hidden'} lg:flex gap-2 lg:gap-3 flex-wrap`}>
              <select
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className={selectClass}
              >
                <option value="all">Todas tecnologias</option>
                <option value="React">React</option>
                <option value="Node.js">Node.js</option>
                <option value="PHP">PHP</option>
                <option value="React Native">React Native</option>
                <option value="PostgreSQL">PostgreSQL</option>
                <option value="MongoDB">MongoDB</option>
              </select>

              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className={selectClass}
              >
                <option value="all">Qualquer orçamento</option>
                <option value="0-1000">Até R$ 1.000</option>
                <option value="1000-2000">R$ 1.000 - R$ 2.000</option>
                <option value="2000-3000">R$ 2.000 - R$ 3.000</option>
                <option value="3000-999999">Acima de R$ 3.000</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={selectClass}
              >
                <option value="all">Todos status</option>
                <option value="open">Abertos</option>
                <option value="in-progress">Em andamento</option>
                <option value="completed">Concluídos</option>
              </select>

              {hasActiveFilters && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSearch('')
                    setTechFilter('all')
                    setBudgetFilter('all')
                    setStatusFilter('all')
                  }}
                  className="px-3 py-2.5 bg-danger/10 border border-danger/15 rounded-lg text-danger hover:bg-danger/15 transition-all flex items-center gap-1.5 text-sm"
                >
                  <X size={14} strokeWidth={1.8} />
                  Limpar
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 bg-surface/30 border border-primary/[0.06] rounded-xl"
        >
          <p className="text-text-secondary text-sm">Nenhum projeto encontrado</p>
          <p className="text-text-secondary/60 text-xs mt-1">Tente ajustar os filtros de busca</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: Math.min(index * 0.04, 0.4) }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Publish Modal */}
      {showModal && (
        <PublishModal onClose={() => setShowModal(false)} onSuccess={handleProjectPublished} />
      )}
    </div>
  )
}

export default Dashboard
