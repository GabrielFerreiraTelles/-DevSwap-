import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Image as ImageIcon, File, BarChart3, Plus, Trash2, Send } from 'lucide-react'
import axios from 'axios'

interface CreatePostModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const CreatePostModal = ({ isOpen, onClose, onSuccess }: CreatePostModalProps) => {
  const [content, setContent] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [attachments, setAttachments] = useState<File[]>([])
  const [poll, setPoll] = useState<{ question: string; options: string[] } | null>(null)
  const [postType, setPostType] = useState<'text' | 'image' | 'poll' | 'attachment'>('text')
  const [newPollOption, setNewPollOption] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB')
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setImages(prev => [...prev, result])
      }
      reader.readAsDataURL(file)
    })
  }

  const handleAttachmentSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        alert('O arquivo deve ter no máximo 10MB')
        return
      }
      setAttachments(prev => [...prev, file])
    })
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  const addPollOption = () => {
    if (!newPollOption.trim() || poll!.options.length >= 10) return
    setPoll({
      ...poll!,
      options: [...poll!.options, newPollOption.trim()],
    })
    setNewPollOption('')
  }

  const removePollOption = (index: number) => {
    setPoll({
      ...poll!,
      options: poll!.options.filter((_, i) => i !== index),
    })
  }

  const handleSubmit = async () => {
    if (!content.trim() && !poll && images.length === 0 && attachments.length === 0) {
      alert('Adicione conteúdo à publicação')
      return
    }

    if (poll && (!poll.question.trim() || poll.options.length < 2)) {
      alert('A enquete deve ter uma pergunta e pelo menos 2 opções')
      return
    }

    try {
      // Convert attachments to base64 (in real app, upload to server)
      const attachmentsData = attachments.map((file, index) => ({
        id: index + 1,
        name: file.name,
        url: URL.createObjectURL(file), // In real app, this would be server URL
        type: file.type,
        size: file.size,
      }))

      // Format poll if exists
      const pollData = poll ? {
        id: 1,
        question: poll.question,
        options: poll.options.map((text, index) => ({
          id: index + 1,
          text,
          votes: 0,
          votedBy: [],
        })),
        allowMultiple: false,
      } : undefined

      await axios.post('/api/social/posts', {
        content: content.trim() || undefined,
        images,
        attachments: attachmentsData,
        poll: pollData,
        type: postType,
      })

      // Reset form
      setContent('')
      setImages([])
      setAttachments([])
      setPoll(null)
      setPostType('text')
      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error creating post:', error)
      alert('Erro ao criar publicação')
    }
  }

  if (!isOpen) return null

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
          className="bg-primary-dark border border-primary/[0.08] rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-text">Nova Publicação</h2>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Post Type Selector */}
          <div className="flex gap-2 mb-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPostType('text')
                setPoll(null)
              }}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                postType === 'text' && !poll
                  ? 'bg-primary text-primary-dark'
                  : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
              }`}
            >
              <Send size={18} />
              Texto
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPostType('image')
                setPoll(null)
              }}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                postType === 'image'
                  ? 'bg-primary text-primary-dark'
                  : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
              }`}
            >
              <ImageIcon size={18} />
              Imagem
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPostType('poll')
                if (!poll) {
                  setPoll({ question: '', options: [] })
                }
              }}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                postType === 'poll' || poll
                  ? 'bg-primary text-primary-dark'
                  : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
              }`}
            >
              <BarChart3 size={18} />
              Enquete
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPostType('attachment')
                setPoll(null)
              }}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                postType === 'attachment'
                  ? 'bg-primary text-primary-dark'
                  : 'bg-primary-dark border border-primary/[0.08] text-text hover:bg-primary/[0.08]'
              }`}
            >
              <File size={18} />
              Anexo
            </motion.button>
          </div>

          {/* Content */}
          {!poll ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="O que você está pensando?"
              rows={6}
              maxLength={500}
              className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15 resize-none mb-4"
            />
          ) : (
            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-text mb-2 font-medium">Pergunta da Enquete</label>
                <input
                  type="text"
                  value={poll.question}
                  onChange={(e) => setPoll({ ...poll, question: e.target.value })}
                  placeholder="Digite a pergunta..."
                  className="w-full px-4 py-3 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                />
              </div>
              <div>
                <label className="block text-text mb-2 font-medium">Opções</label>
                <div className="space-y-2 mb-2">
                  {poll.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...poll.options]
                          newOptions[index] = e.target.value
                          setPoll({ ...poll, options: newOptions })
                        }}
                        className="flex-1 px-4 py-2 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                        placeholder={`Opção ${index + 1}`}
                      />
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removePollOption(index)}
                        className="p-2 text-danger hover:bg-danger/[0.06] rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </motion.button>
                    </div>
                  ))}
                </div>
                {poll.options.length < 10 && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPollOption}
                      onChange={(e) => setNewPollOption(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addPollOption()}
                      placeholder="Adicionar opção..."
                      className="flex-1 px-4 py-2 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text placeholder-text-secondary focus:border-primary/[0.08] focus:ring-1 focus:ring-primary/15"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={addPollOption}
                      className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-colors"
                    >
                      <Plus size={18} />
                    </motion.button>
                  </div>
                )}
                <p className="text-text-secondary text-xs mt-2">
                  {poll.options.length}/10 opções (mínimo 2)
                </p>
              </div>
            </div>
          )}

          {/* Images Preview */}
          {images.length > 0 && (
            <div className="mb-4">
              <div className="grid grid-cols-2 gap-2">
                {images.map((img, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={img}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1 bg-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </motion.button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Attachments Preview */}
          {attachments.length > 0 && (
            <div className="mb-4 space-y-2">
              {attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-surface/40 border border-primary/[0.04] rounded-lg">
                  <div className="flex items-center gap-2">
                    <File size={18} className="text-primary" />
                    <div>
                      <p className="text-text text-sm">{file.name}</p>
                      <p className="text-text-secondary text-xs">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeAttachment(index)}
                    className="p-1 text-danger hover:bg-danger/[0.06] rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </motion.button>
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 mb-4">
            {!poll && (
              <>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => imageInputRef.current?.click()}
                  className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-colors flex items-center gap-2"
                >
                  <ImageIcon size={18} />
                  Imagens
                </motion.button>
              </>
            )}
            {!poll && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleAttachmentSelect}
                  className="hidden"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-primary/[0.06] border border-primary/[0.08] rounded-lg text-primary hover:bg-primary/[0.12] transition-colors flex items-center gap-2"
                >
                  <File size={18} />
                  Anexos
                </motion.button>
              </>
            )}
          </div>

          {/* Character Count */}
          {!poll && (
            <p className="text-text-secondary text-sm mb-4">
              {content.length}/500 caracteres
            </p>
          )}

          {/* Submit Button */}
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-primary/[0.08] rounded-lg text-text hover:bg-primary/[0.08] transition-colors"
            >
              Cancelar
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={
                (!content.trim() && !poll && images.length === 0 && attachments.length === 0) ||
                (poll && (!poll.question.trim() || poll.options.length < 2))
              }
              className="flex-1 px-4 py-2 bg-primary text-primary-dark font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Publicar
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default CreatePostModal
