import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Send, Paperclip, X, File, User, Briefcase, Download, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import UserProfile from '../components/UserProfile'
import Timer from '../components/Timer'

interface Conversation {
  id: number
  projectId: number
  projectTitle: string
  otherUserId: number
  otherUserName: string
  lastMessage: string
  timestamp: string
  unread: number
  proposalAccepted?: boolean
  deadline?: number
  timerStartedAt?: string
  isCandidate?: boolean
}

interface Attachment {
  id: number
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
}

interface Message {
  id: number
  senderId: number
  content: string
  timestamp: string
  attachments?: Attachment[]
}

const Messages = () => {
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null)
  const [selectedConversationData, setSelectedConversationData] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [viewingUserId, setViewingUserId] = useState<number | null>(null)
  const [conversationMeta, setConversationMeta] = useState<{
    proposalAccepted?: boolean
    deadline?: number
    timerStartedAt?: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentUserId = 1 // Mock current user ID

  useEffect(() => {
    fetchConversations()
    
    // Check for conversation ID in URL params
    const urlParams = new URLSearchParams(window.location.search)
    const conversationId = urlParams.get('conversation')
    if (conversationId) {
      setSelectedConversation(parseInt(conversationId))
      // Clean URL
      window.history.replaceState({}, '', '/messages')
    }
  }, [])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation)
    }
  }, [selectedConversation])

  useEffect(() => {
    if (selectedConversation) {
      const conv = conversations.find(c => c.id === selectedConversation)
      setSelectedConversationData(conv || null)
      
      // Update conversation meta from conversations list
      if (conv) {
        setConversationMeta({
          proposalAccepted: conv.proposalAccepted,
          deadline: conv.deadline,
          timerStartedAt: conv.timerStartedAt,
        })
      }
    }
  }, [selectedConversation, conversations])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchConversations = async (preserveSelection = false) => {
    try {
      const response = await axios.get('/api/messages/conversations')
      setConversations(response.data)
      if (response.data.length > 0 && !preserveSelection && !selectedConversation) {
        setSelectedConversation(response.data[0].id)
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching conversations:', error)
      setLoading(false)
    }
  }

  const fetchMessages = async (conversationId: number) => {
    try {
      setMessages([]) // Clear messages first for better UX
      const response = await axios.get(`/api/messages/${conversationId}`)
      
      // Handle both old and new response formats
      if (response.data.messages) {
        setMessages(response.data.messages)
        setConversationMeta(response.data.conversation || null)
      } else {
        setMessages(response.data)
        // Try to get conversation meta from conversations list
        const conv = conversations.find(c => c.id === conversationId)
        if (conv) {
          setConversationMeta({
            proposalAccepted: conv.proposalAccepted,
            deadline: conv.deadline,
            timerStartedAt: conv.timerStartedAt,
          })
        }
      }
      
      // Mark conversation as read when messages are fetched
      try {
        await axios.put(`/api/messages/${conversationId}/read`)
        // Refresh conversations to update unread count (but preserve current selection)
        const convResponse = await axios.get('/api/messages/conversations')
        setConversations(convResponse.data)
      } catch (error) {
        console.error('Error marking conversation as read:', error)
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    }
  }

  const handleAcceptProposal = async () => {
    if (!selectedConversation) return

    try {
      await axios.post(`/api/messages/${selectedConversation}/accept-proposal`)
      // Refresh messages and conversation data
      fetchMessages(selectedConversation)
      fetchConversations()
    } catch (error: any) {
      console.error('Error accepting proposal:', error)
      alert(error.response?.data?.error || 'Erro ao aceitar proposta')
    }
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

  const sendMessage = async () => {
    if ((!messageInput.trim() && attachments.length === 0) || !selectedConversation) return

    try {
      let uploadedAttachments = []
      
      // Upload attachments if any
      if (attachments.length > 0) {
        const formData = new FormData()
        attachments.forEach((file) => {
          formData.append('files', file)
        })
        
        // In a real app, upload files to server
        // For now, create mock attachment objects
        uploadedAttachments = attachments.map((file, index) => ({
          id: Date.now() + index,
          fileName: file.name,
          fileUrl: URL.createObjectURL(file),
          fileType: file.type,
          fileSize: file.size,
        }))
      }

      const response = await axios.post('/api/messages', {
        conversationId: selectedConversation,
        receiverId: selectedConversationData?.otherUserId,
        content: messageInput,
        attachments: uploadedAttachments,
      })
      
      setMessages([...messages, response.data])
      setMessageInput('')
      setAttachments([])
      
      // Refresh conversations to update last message
      fetchConversations()
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold text-text mb-2">Mensagens</h1>
        <p className="text-text-secondary">Converse com clientes e desenvolvedores</p>
      </div>

      <div className="flex gap-6 h-[calc(100vh-250px)]">
        {/* Conversations List */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-80 bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl p-4 overflow-y-auto"
        >
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <p>Nenhuma conversa ainda</p>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => (
                <motion.div
                  key={conv.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (selectedConversation !== conv.id) {
                      setSelectedConversation(conv.id)
                    }
                  }}
                  className={`p-4 rounded-lg cursor-pointer transition-all border ${
                    selectedConversation === conv.id
                      ? 'bg-primary/20 border-primary/40'
                      : 'bg-primary-dark/30 border-primary/10 hover:border-primary/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-text">{conv.otherUserName}</h3>
                      <p className="text-text-secondary text-xs mt-1 flex items-center gap-1">
                        <Briefcase size={12} />
                        {conv.projectTitle}
                      </p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="bg-primary text-primary-dark text-xs px-2 py-1 rounded-full">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm line-clamp-2 mt-2">{conv.lastMessage}</p>
                  <p className="text-text-secondary text-xs mt-2">{formatTime(conv.timestamp)}</p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Chat Area */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex-1 bg-primary-dark/50 backdrop-blur-sm border border-primary/20 rounded-xl flex flex-col"
        >
          {selectedConversation ? (
            <>
              <div className="p-6 border-b border-primary/20">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-xl font-bold text-text">
                        {selectedConversationData?.otherUserName}
                      </h2>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                          setViewingUserId(selectedConversationData?.otherUserId || null)
                          setShowUserProfile(true)
                        }}
                        className="p-1.5 text-text-secondary hover:text-primary transition-colors"
                        title="Ver perfil"
                      >
                        <User size={18} />
                      </motion.button>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary text-sm">
                      <Briefcase size={14} />
                      <span>{selectedConversationData?.projectTitle}</span>
                    </div>
                  </div>
                </div>

                {/* Timer or Accept Proposal Button */}
                {conversationMeta && (
                  <div className="mt-4">
                    {conversationMeta.proposalAccepted && conversationMeta.timerStartedAt && conversationMeta.deadline ? (
                      <Timer
                        deadline={conversationMeta.deadline}
                        startedAt={conversationMeta.timerStartedAt}
                      />
                    ) : !conversationMeta.proposalAccepted && selectedConversationData?.isCandidate ? (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-accent/10 border border-accent/20 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-4">
                          <div>
                            <p className="text-text font-semibold mb-1">Proposta de Projeto</p>
                            <p className="text-text-secondary text-sm">
                              Prazo: {conversationMeta.deadline} dias após confirmação
                            </p>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleAcceptProposal}
                            className="px-6 py-3 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
                          >
                            <CheckCircle2 size={20} />
                            Aceitar Proposta
                          </motion.button>
                        </div>
                      </motion.div>
                    ) : !conversationMeta.proposalAccepted ? (
                      <div className="text-text-secondary text-sm bg-primary/5 border border-primary/10 rounded-lg p-3">
                        Aguardando confirmação do desenvolvedor...
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.senderId === 1 ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-4 ${
                        msg.senderId === 1
                          ? 'bg-gradient-primary text-primary-dark'
                          : 'bg-primary-dark/50 border border-primary/20 text-text'
                      }`}
                    >
                      {msg.content && <p className="mb-2">{msg.content}</p>}
                      
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="space-y-2 mb-2">
                          {msg.attachments.map((attachment) => {
                            const handleDownload = async () => {
                              try {
                                // Create a temporary link to download the file
                                const link = document.createElement('a')
                                link.href = attachment.fileUrl
                                link.download = attachment.fileName
                                link.target = '_blank'
                                document.body.appendChild(link)
                                link.click()
                                document.body.removeChild(link)
                              } catch (error) {
                                console.error('Error downloading file:', error)
                                // Fallback: open in new tab
                                window.open(attachment.fileUrl, '_blank')
                              }
                            }

                            return (
                              <motion.div
                                key={attachment.id}
                                whileHover={{ scale: 1.02 }}
                                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                                  msg.senderId === 1
                                    ? 'bg-primary-dark/20 border border-primary-dark/30'
                                    : 'bg-primary-dark/30 border border-primary/20'
                                }`}
                              >
                                <div className="flex-shrink-0">
                                  <File 
                                    size={20} 
                                    className={msg.senderId === 1 ? 'text-primary-dark' : 'text-primary'} 
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium truncate ${
                                    msg.senderId === 1 ? 'text-primary-dark' : 'text-text'
                                  }`}>
                                    {attachment.fileName}
                                  </p>
                                  <p className={`text-xs ${
                                    msg.senderId === 1 ? 'text-primary-dark/70' : 'text-text-secondary'
                                  }`}>
                                    {formatFileSize(attachment.fileSize)} • {attachment.fileType || 'Arquivo'}
                                  </p>
                                </div>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={handleDownload}
                                  className={`flex-shrink-0 p-2 rounded-lg transition-all ${
                                    msg.senderId === 1
                                      ? 'bg-primary-dark/30 hover:bg-primary-dark/50 text-primary-dark'
                                      : 'bg-primary/10 hover:bg-primary/20 text-primary'
                                  }`}
                                  title="Baixar arquivo"
                                >
                                  <Download size={18} />
                                </motion.button>
                              </motion.div>
                            )
                          })}
                        </div>
                      )}
                      
                      <p className={`text-xs ${msg.senderId === 1 ? 'text-primary-dark/70' : 'text-text-secondary'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-6 border-t border-primary/20">
                {/* Attachments Preview */}
                {attachments.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-lg"
                      >
                        <File size={16} className="text-primary" />
                        <span className="text-sm text-text truncate max-w-[150px]">{file.name}</span>
                        <button
                          onClick={() => removeAttachment(index)}
                          className="text-text-secondary hover:text-text transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text-secondary hover:text-text hover:border-primary/40 transition-all"
                    title="Anexar arquivo"
                  >
                    <Paperclip size={20} />
                  </motion.button>
                  
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Digite sua mensagem..."
                    className="flex-1 px-4 py-3 bg-primary-dark border border-primary/20 rounded-lg text-text placeholder-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={sendMessage}
                    disabled={!messageInput.trim() && attachments.length === 0}
                    className="px-6 py-3 bg-gradient-primary text-primary-dark font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={20} />
                  </motion.button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-text-secondary">
              <p>Selecione uma conversa para começar</p>
            </div>
          )}
        </motion.div>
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
    </div>
  )
}

export default Messages
