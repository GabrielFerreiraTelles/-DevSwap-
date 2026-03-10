import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Star, Save } from 'lucide-react'
import axios from 'axios'

interface RatingModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  projectId: number
  projectTitle: string
  raterId: number
  raterName: string
  ratedUserId: number
  ratedUserName: string
}

const RatingModal = ({
  isOpen,
  onClose,
  onSave,
  projectId,
  projectTitle,
  raterId,
  raterName,
  ratedUserId,
  ratedUserName,
}: RatingModalProps) => {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [actualRaterName, setActualRaterName] = useState(raterName)

  // Fetch actual rater name and reset form
  useEffect(() => {
    if (isOpen && raterId) {
      axios.get(`/api/users/${raterId}`)
        .then(response => setActualRaterName(response.data.name))
        .catch(() => setActualRaterName(raterName))
    } else if (!isOpen) {
      // Reset form when modal closes
      setRating(0)
      setHoveredRating(0)
      setComment('')
    }
  }, [isOpen, raterId, raterName])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (rating === 0) {
      alert('Por favor, selecione uma avaliação de 1 a 5 estrelas')
      return
    }

    setLoading(true)

    try {
      await axios.post('/api/ratings', {
        projectId,
        projectTitle,
        raterId,
        raterName: actualRaterName,
        ratedUserId,
        rating,
        comment: comment.trim() || undefined,
      })
      
      onSave()
      onClose()
      // Reset form
      setRating(0)
      setComment('')
    } catch (error: any) {
      console.error('Error submitting rating:', error)
      alert(error.response?.data?.error || 'Erro ao enviar avaliação. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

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
              className="w-full max-w-md bg-primary-dark border border-primary/[0.08] rounded-2xl shadow-2xl overflow-hidden pointer-events-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-semibold text-text">Avaliar {ratedUserName}</h2>
                  <button
                    onClick={onClose}
                    className="text-text-secondary hover:text-text transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="mb-6">
                  <p className="text-text-secondary mb-2">Projeto: <span className="text-text font-medium">{projectTitle}</span></p>
                  <p className="text-text-secondary text-sm">Avalie o trabalho realizado de 1 a 5 estrelas</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Star Rating */}
                  <div>
                    <label className="block text-text mb-3 font-medium">Avaliação *</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(0)}
                          className="focus:outline-none"
                        >
                          <Star
                            size={40}
                            className={`transition-colors ${
                              star <= (hoveredRating || rating)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-text-secondary'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    {rating > 0 && (
                      <p className="text-text-secondary text-sm mt-2">
                        {rating === 1 && 'Péssimo'}
                        {rating === 2 && 'Ruim'}
                        {rating === 3 && 'Regular'}
                        {rating === 4 && 'Bom'}
                        {rating === 5 && 'Excelente'}
                      </p>
                    )}
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-text mb-2 font-medium">Comentário (opcional)</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={4}
                      maxLength={500}
                      className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 resize-none"
                      placeholder="Deixe um comentário sobre o trabalho realizado..."
                    />
                    <p className="text-text-secondary text-sm mt-1">
                      {comment.length}/500 caracteres
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4">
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
                      disabled={loading || rating === 0}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 px-6 py-3 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-primary-dark border-t-transparent rounded-full animate-spin"></div>
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Enviar Avaliação
                        </>
                      )}
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default RatingModal
