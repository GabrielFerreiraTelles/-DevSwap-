import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, CheckCircle2, Plus, Trash2, Upload, File, Zap } from 'lucide-react'
import axios from 'axios'
import { Milestone, ProjectAttachment } from '../types'

interface PublishModalProps {
  onClose: () => void
  onSuccess: () => void
}

interface FormErrors {
  title?: string
  description?: string
  budget?: string
  technologies?: string
  deadline?: string
  milestones?: string
}

const PublishModal = ({ onClose, onSuccess }: PublishModalProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    technologies: '',
    tags: '',
    deadline: '30',
    urgent: false,
  })
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [attachments, setAttachments] = useState<File[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const calculateUrgentBudget = (budget: number) => {
    return urgent ? Math.round(budget * 1.1 * 100) / 100 : budget
  }

  const urgent = formData.urgent
  const baseBudget = parseFloat(formData.budget) || 0
  const finalBudget = urgent ? Math.round(baseBudget * 1.1 * 100) / 100 : baseBudget

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório'
    } else if (formData.title.length < 10) {
      newErrors.title = 'Título deve ter pelo menos 10 caracteres'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória'
    } else if (formData.description.length < 50) {
      newErrors.description = 'Descrição deve ter pelo menos 50 caracteres'
    }

    const budget = parseFloat(formData.budget)
    if (!formData.budget || isNaN(budget)) {
      newErrors.budget = 'Orçamento inválido'
    } else if (budget < 100) {
      newErrors.budget = 'Orçamento mínimo é R$ 100,00'
    }

    if (!formData.technologies.trim()) {
      newErrors.technologies = 'Tecnologias são obrigatórias'
    }

    const deadline = parseInt(formData.deadline)
    if (!formData.deadline || isNaN(deadline) || deadline < 1) {
      newErrors.deadline = 'Prazo inválido'
    }

    // Validate milestones sum to 100%
    if (milestones.length > 0) {
      const totalPercentage = milestones.reduce((sum, m) => sum + m.percentage, 0)
      if (totalPercentage !== 100) {
        newErrors.milestones = 'A soma das milestones deve ser 100%'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const addMilestone = () => {
    const defaultPercentages = [25, 50, 75, 100]
    const usedPercentages = milestones.map(m => m.percentage)
    const availablePercentage = defaultPercentages.find(p => !usedPercentages.includes(p)) || 25

    const newMilestone: Milestone = {
      id: Date.now(),
      name: `Milestone ${milestones.length + 1}`,
      description: '',
      percentage: availablePercentage,
      amount: (baseBudget * availablePercentage) / 100,
      status: 'pending',
      deadline: 7, // Default 7 days
    }
    setMilestones([...milestones, newMilestone])
  }

  const removeMilestone = (id: number) => {
    setMilestones(milestones.filter(m => m.id !== id))
  }

  const updateMilestone = (id: number, field: keyof Milestone, value: any) => {
    setMilestones(milestones.map(m => {
      if (m.id === id) {
        const updated = { ...m, [field]: value }
        if (field === 'percentage' && baseBudget > 0) {
          updated.amount = (baseBudget * updated.percentage) / 100
        }
        return updated
      }
      return m
    }))
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setAttachments([...attachments, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    setErrors({})

    try {
      // Upload attachments if any
      let uploadedAttachments: ProjectAttachment[] = []
      if (attachments.length > 0) {
        // In a real app, upload files to server
        // For now, create mock attachment objects
        uploadedAttachments = attachments.map((file, index) => ({
          id: Date.now() + index,
          fileName: file.name,
          fileUrl: URL.createObjectURL(file), // Temporary URL
          fileType: file.type,
          fileSize: file.size,
          uploadedAt: new Date().toISOString(),
        }))
      }

      // Calculate final budget with urgent markup
      const finalBudgetValue = urgent ? Math.round(baseBudget * 1.1 * 100) / 100 : baseBudget

      // Calculate milestone amounts based on final budget
      const milestonesWithAmounts = milestones.map(m => ({
        ...m,
        amount: (finalBudgetValue * m.percentage) / 100,
      }))

      await axios.post('/api/projects', {
        title: formData.title.trim(),
        description: formData.description.trim(),
        budget: finalBudgetValue,
        originalBudget: urgent ? baseBudget : undefined,
        technologies: formData.technologies.split(',').map((t) => t.trim()).filter(Boolean),
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        deadline: parseInt(formData.deadline),
        urgent: urgent,
        milestones: milestonesWithAmounts.length > 0 ? milestonesWithAmounts : undefined,
        attachments: uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
        priority: urgent ? 100 : 0, // Higher priority for urgent projects
      })
      
      setSuccess(true)
      setTimeout(() => {
        onSuccess()
        setFormData({
          title: '',
          description: '',
          budget: '',
          technologies: '',
          tags: '',
          deadline: '30',
          urgent: false,
        })
        setMilestones([])
        setAttachments([])
        setSuccess(false)
      }, 1500)
    } catch (error: any) {
      console.error('Error publishing project:', error)
      setErrors({ 
        title: error.response?.data?.error || 'Erro ao publicar projeto. Tente novamente.' 
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-primary-dark border border-primary/[0.08] rounded-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-semibold text-text">Publicar Novo Projeto</h2>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {success ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 className="text-success" size={40} />
              </motion.div>
              <h3 className="text-base font-semibold text-text mb-2">Projeto Publicado!</h3>
              <p className="text-text-secondary">Seu projeto foi publicado com sucesso.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-text mb-2 font-medium">
                  Título do Projeto *
                  <span className="text-text-secondary text-sm ml-2">
                    ({formData.title.length}/100)
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value })
                    if (errors.title) setErrors({ ...errors, title: undefined })
                  }}
                  className={`w-full px-4 py-3 bg-primary-dark border rounded-lg text-text focus:outline-none focus:ring-2 transition-all ${
                    errors.title
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-primary/[0.08] focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="Ex: Sistema de Autenticação JWT"
                />
                {errors.title && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-danger text-sm mt-1 flex items-center gap-1"
                  >
                    <AlertCircle size={14} />
                    {errors.title}
                  </motion.p>
                )}
              </div>

              <div>
                <label className="block text-text mb-2 font-medium">
                  Descrição *
                  <span className="text-text-secondary text-sm ml-2">
                    ({formData.description.length}/2000)
                  </span>
                </label>
                <textarea
                  maxLength={2000}
                  rows={6}
                  value={formData.description}
                  onChange={(e) => {
                    setFormData({ ...formData, description: e.target.value })
                    if (errors.description) setErrors({ ...errors, description: undefined })
                  }}
                  className={`w-full px-4 py-3 bg-primary-dark border rounded-lg text-text focus:outline-none focus:ring-2 resize-none transition-all ${
                    errors.description
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-primary/[0.08] focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="Descreva o projeto em detalhes, incluindo requisitos técnicos, funcionalidades esperadas..."
                />
                {errors.description && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-danger text-sm mt-1 flex items-center gap-1"
                  >
                    <AlertCircle size={14} />
                    {errors.description}
                  </motion.p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-text mb-2 font-medium">Orçamento Base (R$) *</label>
                  <input
                    type="number"
                    min="100"
                    step="0.01"
                    value={formData.budget}
                    onChange={(e) => {
                      setFormData({ ...formData, budget: e.target.value })
                      if (errors.budget) setErrors({ ...errors, budget: undefined })
                      // Update milestone amounts when budget changes
                      if (baseBudget > 0) {
                        setMilestones(milestones.map(m => ({
                          ...m,
                          amount: (parseFloat(e.target.value) * m.percentage) / 100,
                        })))
                      }
                    }}
                    className={`w-full px-4 py-3 bg-primary-dark border rounded-lg text-text focus:outline-none focus:ring-2 transition-all ${
                      errors.budget
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-primary/[0.08] focus:border-primary focus:ring-primary/20'
                    }`}
                    placeholder="1500.00"
                  />
                  {errors.budget && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-danger text-sm mt-1 flex items-center gap-1"
                    >
                      <AlertCircle size={14} />
                      {errors.budget}
                    </motion.p>
                  )}
                </div>

                <div>
                  <label className="block text-text mb-2 font-medium">Prazo (dias) *</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={formData.deadline}
                    onChange={(e) => {
                      setFormData({ ...formData, deadline: e.target.value })
                      if (errors.deadline) setErrors({ ...errors, deadline: undefined })
                    }}
                    className={`w-full px-4 py-3 bg-primary-dark border rounded-lg text-text focus:outline-none focus:ring-2 transition-all ${
                      errors.deadline
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-primary/[0.08] focus:border-primary focus:ring-primary/20'
                    }`}
                  />
                  {errors.deadline && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-danger text-sm mt-1 flex items-center gap-1"
                    >
                      <AlertCircle size={14} />
                      {errors.deadline}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Urgent Toggle */}
              <div className="p-4 bg-warning/10 border border-accent/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Zap className="text-warning" size={20} />
                    <div>
                      <label className="block text-text font-medium cursor-pointer">
                        Projeto Urgente
                      </label>
                      <p className="text-text-secondary text-sm">
                        Aumenta o valor em 10% e ganha maior visibilidade
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={urgent}
                      onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-primary-dark border border-primary/[0.08] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-warning"></div>
                  </label>
                </div>
                {urgent && baseBudget > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 pt-3 border-t border-accent/20"
                  >
                    <p className="text-sm text-text-secondary">
                      Valor original: <span className="text-text font-semibold">R$ {baseBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </p>
                    <p className="text-sm text-warning font-semibold">
                      Valor final: R$ {finalBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (+10%)
                    </p>
                  </motion.div>
                )}
              </div>

              <div>
                <label className="block text-text mb-2 font-medium">Tecnologias *</label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => {
                    setFormData({ ...formData, technologies: e.target.value })
                    if (errors.technologies) setErrors({ ...errors, technologies: undefined })
                  }}
                  className={`w-full px-4 py-3 bg-primary-dark border rounded-lg text-text focus:outline-none focus:ring-2 transition-all ${
                    errors.technologies
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-primary/[0.08] focus:border-primary focus:ring-primary/20'
                  }`}
                  placeholder="React, Node.js, MongoDB"
                />
                <p className="text-text-secondary text-sm mt-1">Separe por vírgula (ex: React, Node.js, MongoDB)</p>
                {errors.technologies && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-danger text-sm mt-1 flex items-center gap-1"
                  >
                    <AlertCircle size={14} />
                    {errors.technologies}
                  </motion.p>
                )}
              </div>

              <div>
                <label className="block text-text mb-2 font-medium">Tags (opcional)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 transition-all"
                  placeholder="API, Frontend, Backend"
                />
                <p className="text-text-secondary text-sm mt-1">Separe por vírgula para facilitar a busca</p>
              </div>

              {/* Milestones Section */}
              <div className="border border-primary/[0.08] rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <label className="block text-text font-medium mb-1">Milestones de Pagamento (opcional)</label>
                    <p className="text-text-secondary text-sm">
                      Divida o pagamento em etapas (25%, 50%, 75%, 100%)
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={addMilestone}
                    disabled={milestones.length >= 4}
                    className="px-3 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Adicionar
                  </motion.button>
                </div>
                {errors.milestones && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-danger text-sm mb-2 flex items-center gap-1"
                  >
                    <AlertCircle size={14} />
                    {errors.milestones}
                  </motion.p>
                )}
                <div className="space-y-3">
                  {milestones.map((milestone) => (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 bg-surface/40 border border-primary/[0.04] rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={milestone.name}
                            onChange={(e) => updateMilestone(milestone.id, 'name', e.target.value)}
                            placeholder="Nome da milestone"
                            className="w-full px-3 py-2 bg-primary-dark border border-primary/[0.08] rounded-lg text-text text-sm focus:outline-none focus:border-primary"
                          />
                          <textarea
                            value={milestone.description}
                            onChange={(e) => updateMilestone(milestone.id, 'description', e.target.value)}
                            placeholder="Descrição do que deve ser entregue"
                            rows={2}
                            className="w-full px-3 py-2 bg-primary-dark border border-primary/[0.08] rounded-lg text-text text-sm focus:outline-none focus:border-primary resize-none"
                          />
                          <div className="flex items-center gap-2 flex-wrap">
                            <select
                              value={milestone.percentage}
                              onChange={(e) => updateMilestone(milestone.id, 'percentage', parseInt(e.target.value))}
                              className="px-3 py-2 bg-primary-dark border border-primary/[0.08] rounded-lg text-text text-sm focus:outline-none focus:border-primary"
                            >
                              <option value={25}>25%</option>
                              <option value={50}>50%</option>
                              <option value={75}>75%</option>
                              <option value={100}>100%</option>
                            </select>
                            <span className="text-text-secondary text-sm">
                              = R$ {milestone.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <div className="flex items-center gap-2 ml-auto">
                              <label className="text-text-secondary text-sm whitespace-nowrap">Prazo:</label>
                              <input
                                type="number"
                                min="1"
                                max="365"
                                value={milestone.deadline || 7}
                                onChange={(e) => updateMilestone(milestone.id, 'deadline', parseInt(e.target.value))}
                                className="w-20 px-2 py-1 bg-primary-dark border border-primary/[0.08] rounded-lg text-text text-sm focus:outline-none focus:border-primary"
                                placeholder="7"
                              />
                              <span className="text-text-secondary text-sm">dias</span>
                            </div>
                          </div>
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeMilestone(milestone.id)}
                          className="p-2 text-danger hover:bg-danger/[0.06] rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                  {milestones.length === 0 && (
                    <p className="text-text-secondary text-sm text-center py-4">
                      Nenhuma milestone adicionada. O pagamento será feito 100% na conclusão.
                    </p>
                  )}
                </div>
              </div>

              {/* Attachments Section */}
              <div className="border border-primary/[0.08] rounded-lg p-4">
                <label className="block text-text font-medium mb-3">Anexos (opcional)</label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-all cursor-pointer"
                >
                  <Upload size={18} />
                  Selecionar Arquivos
                </label>
                {attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-surface/40 border border-primary/[0.04] rounded-lg"
                      >
                        <div className="flex items-center gap-2 flex-1">
                          <File size={16} className="text-primary" />
                          <span className="text-sm text-text truncate">{file.name}</span>
                          <span className="text-xs text-text-secondary">
                            {formatFileSize(file.size)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="p-1 text-danger hover:bg-danger/[0.06] rounded transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-3 border border-primary/[0.08] rounded-lg text-text hover:bg-primary/[0.08] transition-colors"
                >
                  Cancelar
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-dark border-t-transparent rounded-full animate-spin"></div>
                      Publicando...
                    </span>
                  ) : (
                    `Publicar ${urgent ? '(Urgente)' : ''}`
                  )}
                </motion.button>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default PublishModal
