import { useState, useEffect } from 'react'
import axios from 'axios'

export const useUnreadMessages = () => {
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('/api/messages/conversations')
      const totalUnread = response.data.reduce((sum: number, conv: any) => sum + (conv.unread || 0), 0)
      setUnreadCount(totalUnread)
    } catch (error) {
      console.error('Error fetching unread messages count:', error)
    }
  }

  useEffect(() => {
    fetchUnreadCount()
    // Poll for new messages every 10 seconds
    const interval = setInterval(fetchUnreadCount, 10000)
    return () => clearInterval(interval)
  }, [])

  return { unreadCount, refreshCount: fetchUnreadCount }
}
