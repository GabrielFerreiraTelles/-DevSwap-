import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, Plus, Trash2, Camera, Image as ImageIcon } from 'lucide-react'
import axios from 'axios'
import { User, Project } from '../types'

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  user: User | null
}

const EditProfileModal = ({ isOpen, onClose, onSave, user }: EditProfileModalProps) => {
  const [formData, setFormData] = useState({
    bio: '',
    skills: [] as string[],
    yearsOfExperience: '',
    education: '',
    portfolioProjects: [] as number[],
    location: '',
    website: '',
    github: '',
    linkedin: '',
    avatar: '',
  })
  const [skillInput, setSkillInput] = useState('')
  const [availableProjects, setAvailableProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        bio: user.bio || '',
        skills: user.skills || [],
        yearsOfExperience: user.yearsOfExperience?.toString() || '',
        education: user.education || '',
        portfolioProjects: user.portfolioProjects || [],
        location: user.location || '',
        website: user.website || '',
        github: user.github || '',
        linkedin: user.linkedin || '',
        avatar: user.avatar || '',
      })
      setAvatarPreview(user.avatar || null)
      fetchCompletedProjects()
    }
  }, [isOpen, user])

  const fetchCompletedProjects = async () => {
    try {
      const response = await axios.get('/api/projects')
      // Filter only completed projects where user was the selected candidate
      const completed = response.data.filter(
        (p: Project) => p.status === 'completed' && p.selectedCandidateId === user?.id
      )
      setAvailableProjects(completed)
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] })
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) })
  }

  const togglePortfolioProject = (projectId: number) => {
    if (formData.portfolioProjects.includes(projectId)) {
      setFormData({
        ...formData,
        portfolioProjects: formData.portfolioProjects.filter(id => id !== projectId),
      })
    } else {
      setFormData({
        ...formData,
        portfolioProjects: [...formData.portfolioProjects, projectId],
      })
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione um arquivo de imagem válido')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB')
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setAvatarPreview(result)
        setFormData({ ...formData, avatar: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveAvatar = () => {
    setAvatarPreview(null)
    setFormData({ ...formData, avatar: '' })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await axios.put('/api/users/me', {
        ...formData,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        avatar: formData.avatar || undefined, // Send avatar as base64 or empty string
      })
      onSave()
      onClose()
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Erro ao atualizar perfil. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-primary-dark border border-primary/[0.08] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col pointer-events-auto"
            >
              {/* Header */}
              <div className="p-6 border-b border-primary/[0.08] flex items-center justify-between">
                <h2 className="text-base font-semibold text-text">Editar Perfil</h2>
                <button
                  onClick={onClose}
                  className="text-text-secondary hover:text-text transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Avatar Upload */}
                <div>
                  <label className="block text-text mb-2 font-medium">Foto de Perfil</label>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/[0.12] flex items-center justify-center text-2xl font-bold text-primary-dark overflow-hidden border-4 border-primary/30">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt="Avatar preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{user.name.charAt(0)}</span>
                        )}
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-primary-dark rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
                        title="Alterar foto"
                      >
                        <Camera size={16} />
                      </motion.button>
                    </div>
                    <div className="flex-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                      <div className="space-y-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-colors flex items-center gap-2"
                        >
                          <ImageIcon size={16} />
                          {avatarPreview ? 'Alterar Foto' : 'Adicionar Foto'}
                        </motion.button>
                        {avatarPreview && (
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleRemoveAvatar}
                            className="px-4 py-2 bg-danger/[0.06] border border-danger/[0.08] rounded-lg text-danger hover:bg-red-500/20 transition-colors flex items-center gap-2"
                          >
                            <Trash2 size={16} />
                            Remover Foto
                          </motion.button>
                        )}
                      </div>
                      <p className="text-text-secondary text-xs mt-2">
                        Formatos aceitos: JPG, PNG, GIF. Tamanho máximo: 5MB
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-text mb-2 font-medium">Sobre você</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                    maxLength={500}
                    className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 resize-none"
                    placeholder="Descreva sua experiência, especialidades e o que você busca..."
                  />
                  <p className="text-text-secondary text-sm mt-1">
                    {formData.bio.length}/500 caracteres
                  </p>
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-text mb-2 font-medium">Tecnologias e Habilidades</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      placeholder="Ex: React, Node.js, TypeScript"
                      className="flex-1 px-4 py-2 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                    />
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={addSkill}
                      className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-colors"
                    >
                      <Plus size={18} />
                    </motion.button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <motion.span
                        key={skill}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="px-3 py-1 bg-primary/[0.06] border border-primary/[0.08] rounded-full text-sm text-primary flex items-center gap-2"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="text-primary hover:text-danger transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </motion.span>
                    ))}
                  </div>
                </div>

                {/* Experience and Education */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-text mb-2 font-medium">Anos de Experiência</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={formData.yearsOfExperience}
                      onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                      placeholder="Ex: 5"
                    />
                  </div>
                  <div>
                    <label className="block text-text mb-2 font-medium">Escolaridade</label>
                    <select
                      value={formData.education}
                      onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                    >
                      <option value="">Selecione...</option>
                      <option value="Ensino Médio">Ensino Médio</option>
                      <option value="Técnico">Técnico</option>
                      <option value="Superior Incompleto">Superior Incompleto</option>
                      <option value="Superior Completo">Superior Completo</option>
                      <option value="Pós-graduação">Pós-graduação</option>
                      <option value="Mestrado">Mestrado</option>
                      <option value="Doutorado">Doutorado</option>
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-text mb-2 font-medium">Localização</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                    placeholder="Ex: São Paulo, Brasil"
                  />
                </div>

                {/* Social Links */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-text mb-2 font-medium">Website</label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block text-text mb-2 font-medium">GitHub</label>
                    <input
                      type="text"
                      value={formData.github}
                      onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                      placeholder="username"
                    />
                  </div>
                  <div>
                    <label className="block text-text mb-2 font-medium">LinkedIn</label>
                    <input
                      type="text"
                      value={formData.linkedin}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                      placeholder="username"
                    />
                  </div>
                </div>

                {/* Portfolio Projects */}
                {availableProjects.length > 0 && (
                  <div>
                    <label className="block text-text mb-2 font-medium">
                      Projetos no Portfólio (selecione projetos concluídos)
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {availableProjects.map((project) => (
                        <label
                          key={project.id}
                          className="flex items-center gap-3 p-3 bg-surface/40 border border-primary/[0.04] rounded-lg cursor-pointer hover:bg-surface/60 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={formData.portfolioProjects.includes(project.id)}
                            onChange={() => togglePortfolioProject(project.id)}
                            className="w-4 h-4 text-primary bg-primary-dark border-primary/[0.08] rounded focus:ring-primary/20"
                          />
                          <div className="flex-1">
                            <p className="text-text font-medium">{project.title}</p>
                            <p className="text-text-secondary text-sm">
                              R$ {project.budget.toLocaleString('pt-BR')} • {project.deadline} dias
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClose}
                    className="flex-1 px-6 py-3 border border-primary/[0.08] rounded-lg text-text hover:bg-primary/[0.08] transition-colors"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-dark border-t-transparent rounded-full animate-spin"></div>
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Salvar Alterações
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default EditProfileModal
