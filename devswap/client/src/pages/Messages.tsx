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
  const currentUserId = 1

  useEffect(() => {
    fetchConversations()
    const urlParams = new URLSearchParams(window.location.search)
    const conversationId = urlParams.get('conversation')
    if (conversationId) {
      setSelectedConversation(parseInt(conversationId))
      window.history.replaceState({}, '', '/messages')
    }
  }, [])

  useEffect(() => {
    if (selectedConversation) fetchMessages(selectedConversation)
  }, [selectedConversation])

  useEffect(() => {
    if (selectedConversation) {
      const conv = conversations.find(c => c.id === selectedConversation)
      setSelectedConversationData(conv || null)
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
      setMessages([])
      const response = await axios.get(`/api/messages/${conversationId}`)
      if (response.data.messages) {
        setMessages(response.data.messages)
        setConversationMeta(response.data.conversation || null)
      } else {
        setMessages(response.data)
        const conv = conversations.find(c => c.id === conversationId)
        if (conv) {
          setConversationMeta({
            proposalAccepted: conv.proposalAccepted,
            deadline: conv.deadline,
            timerStartedAt: conv.timerStartedAt,
          })
        }
      }
      try {
        await axios.put(`/api/messages/${conversationId}/read`)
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
      if (attachments.length > 0) {
        const formData = new FormData()
        attachments.forEach((file) => formData.append('files', file))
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
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-text mb-1 tracking-tight">Mensagens</h1>
        <p className="text-text-secondary text-sm">Converse com clientes e desenvolvedores</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)]">
        {/* Conversations List */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-72 lg:w-80 bg-surface/40 border border-primary/[0.06] rounded-xl p-3 overflow-y-auto flex-shrink-0"
        >
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-12 text-text-secondary text-sm">
              <p>Nenhuma conversa</p>
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <motion.div
                  key={conv.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (selectedConversation !== conv.id) setSelectedConversation(conv.id)
                  }}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${selectedConversation === conv.id
                      ? 'bg-primary/[0.1] border border-primary/20'
                      : 'border border-transparent hover:bg-primary/[0.04]'
                    }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text text-sm truncate">{conv.otherUserName}</h3>
                      <p className="text-text-secondary text-[10px] mt-0.5 flex items-center gap-1 truncate">
                        <Briefcase size={10} strokeWidth={1.5} />
                        {conv.projectTitle}
                      </p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="bg-primary text-primary-dark text-[10px] font-bold px-1.5 py-0.5 rounded-md ml-2 flex-shrink-0">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary text-xs line-clamp-1 mt-1">{conv.lastMessage}</p>
                  <p className="text-text-secondary/50 text-[10px] mt-1">{formatTime(conv.timestamp)}</p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Chat Area */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex-1 bg-surface/30 border border-primary/[0.06] rounded-xl flex flex-col overflow-hidden"
        >
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(129, 161, 193, 0.06)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h2 className="text-base font-semibold text-text">
                        {selectedConversationData?.otherUserName}
                      </h2>
                      <button
                        onClick={() => {
                          setViewingUserId(selectedConversationData?.otherUserId || null)
                          setShowUserProfile(true)
                        }}
                        className="p-1 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary/[0.06]"
                      >
                        <User size={14} strokeWidth={1.8} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <Briefcase size={12} strokeWidth={1.5} />
                      <span>{selectedConversationData?.projectTitle}</span>
                    </div>
                  </div>
                </div>

                {conversationMeta && (
                  <div className="mt-3">
                    {conversationMeta.proposalAccepted && conversationMeta.timerStartedAt && conversationMeta.deadline ? (
                      <Timer deadline={conversationMeta.deadline} startedAt={conversationMeta.timerStartedAt} />
                    ) : !conversationMeta.proposalAccepted && selectedConversationData?.isCandidate ? (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-primary/[0.06] border border-primary/[0.1] rounded-lg p-3"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-3">
                          <div>
                            <p className="text-text font-medium text-sm mb-0.5">Proposta de Projeto</p>
                            <p className="text-text-secondary text-xs">
                              Prazo: {conversationMeta.deadline} dias
                            </p>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleAcceptProposal}
                            className="px-4 py-2 bg-primary text-primary-dark font-medium rounded-lg transition-all flex items-center gap-1.5 text-sm"
                          >
                            <CheckCircle2 size={16} />
                            Aceitar
                          </motion.button>
                        </div>
                      </motion.div>
                    ) : !conversationMeta.proposalAccepted ? (
                      <div className="text-text-secondary text-xs bg-primary/[0.03] border border-primary/[0.06] rounded-lg p-2.5">
                        Aguardando confirmação do desenvolvedor...
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.senderId === 1 ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-xl p-3.5 ${msg.senderId === 1
                          ? 'bg-primary/20 border border-primary/15 text-text'
                          : 'bg-surface/70 border border-primary/[0.06] text-text'
                        }`}
                    >
                      {msg.content && <p className="text-sm mb-1.5 leading-relaxed">{msg.content}</p>}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="space-y-1.5 mb-1.5">
                          {msg.attachments.map((attachment) => {
                            const handleDownload = () => {
                              try {
                                const link = document.createElement('a')
                                link.href = attachment.fileUrl
                                link.download = attachment.fileName
                                link.target = '_blank'
                                document.body.appendChild(link)
                                link.click()
                                document.body.removeChild(link)
                              } catch (error) {
                                window.open(attachment.fileUrl, '_blank')
                              }
                            }

                            return (
                              <div
                                key={attachment.id}
                                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-primary-dark/40 border border-primary/[0.06]"
                              >
                                <File size={14} className="text-primary/60 flex-shrink-0" strokeWidth={1.8} />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-text truncate">{attachment.fileName}</p>
                                  <p className="text-[10px] text-text-secondary">{formatFileSize(attachment.fileSize)}</p>
                                </div>
                                <button
                                  onClick={handleDownload}
                                  className="p-1.5 rounded-md text-primary/50 hover:text-primary hover:bg-primary/[0.06] transition-all flex-shrink-0"
                                >
                                  <Download size={13} strokeWidth={1.8} />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <p className="text-[10px] text-text-secondary/60">
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="px-5 py-3" style={{ borderTop: '1px solid rgba(129, 161, 193, 0.06)' }}>
                {attachments.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {attachments.map((file, index) => (
                      <div key={index} className="flex items-center gap-1.5 px-2 py-1 bg-primary/[0.06] border border-primary/[0.08] rounded-md">
                        <File size={12} className="text-primary/60" strokeWidth={1.8} />
                        <span className="text-[11px] text-text truncate max-w-[120px]">{file.name}</span>
                        <button onClick={() => removeAttachment(index)} className="text-text-secondary hover:text-text transition-colors">
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="hidden" />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 bg-surface/50 border border-primary/[0.06] rounded-lg text-text-secondary hover:text-primary hover:border-primary/15 transition-all"
                  >
                    <Paperclip size={16} strokeWidth={1.8} />
                  </button>

                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Digite sua mensagem..."
                    className="flex-1 px-3.5 py-2.5 bg-primary-dark/60 border border-primary/[0.08] rounded-lg text-text text-sm placeholder-text-secondary focus:border-primary/20 focus:ring-1 focus:ring-primary/15 transition-all"
                  />

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={sendMessage}
                    disabled={!messageInput.trim() && attachments.length === 0}
                    className="px-4 py-2.5 bg-primary text-primary-dark font-medium rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm"
                  >
                    <Send size={16} strokeWidth={1.8} />
                  </motion.button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-text-secondary text-sm">
              <p>Selecione uma conversa</p>
            </div>
          )}
        </motion.div>
      </div>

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
