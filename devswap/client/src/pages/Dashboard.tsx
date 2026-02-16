import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, TrendingUp, Filter, X } from 'lucide-react'
import axios from 'axios'
import BadgeCard from '../components/BadgeCard'
import ProjectCard from '../components/ProjectCard'
import PublishModal from '../components/PublishModal'
import { Project } from '../types'
import { usePublishModal } from '../hooks/usePublishModal'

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
      const response = await axios.get('/api/projects')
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

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-6"
      >
        <h1 className="text-3xl lg:text-4xl font-bold text-text mb-2">Dashboard</h1>
        <p className="text-text-secondary">Encontre projetos incríveis e cresça sua carreira</p>
      </motion.div>

      {/* Badge Card */}
      <BadgeCard />

      {/* Search and Filters */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-4 lg:p-6"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Buscar projetos por título, descrição ou tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text placeholder-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          
          <div className="flex gap-2 lg:gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden px-4 py-3 bg-primary/10 border border-primary/20 rounded-lg text-text hover:bg-primary/20 transition-all flex items-center gap-2"
            >
              <Filter size={18} />
              <span>Filtros</span>
            </motion.button>
            
            <div className={`${showFilters ? 'flex' : 'hidden'} lg:flex gap-2 lg:gap-4 flex-wrap`}>
              <select
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm lg:text-base"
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
                className="px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm lg:text-base"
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
                className="px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm lg:text-base"
              >
                <option value="all">Todos status</option>
                <option value="open">Abertos</option>
                <option value="in-progress">Em andamento</option>
                <option value="completed">Concluídos</option>
              </select>

              {(search || techFilter !== 'all' || budgetFilter !== 'all' || statusFilter !== 'all') && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSearch('')
                    setTechFilter('all')
                    setBudgetFilter('all')
                    setStatusFilter('all')
                  }}
                  className="px-4 py-3 bg-accent/20 border border-accent/30 rounded-lg text-accent hover:bg-accent/30 transition-all flex items-center gap-2 text-sm lg:text-base"
                >
                  <X size={16} />
                  <span>Limpar</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 bg-primary-dark/50 border border-primary/20 rounded-xl"
        >
          <p className="text-text-secondary text-lg">Nenhum projeto encontrado</p>
          <p className="text-text-secondary mt-2">Tente ajustar os filtros de busca</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6"
        >
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: Math.min(index * 0.05, 0.5) }}
              whileHover={{ y: -4 }}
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
