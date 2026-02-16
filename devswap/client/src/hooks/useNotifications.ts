import { useState, useEffect } from 'react'
import axios from 'axios'

export const useNotifications = () => {
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('/api/notifications')
      const unread = response.data.notifications.filter((n: any) => !n.read).length
      setUnreadCount(unread)
    } catch (error) {
      console.error('Error fetching notifications count:', error)
    }
  }

  useEffect(() => {
    fetchUnreadCount()
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  return { unreadCount, refreshCount: fetchUnreadCount }
}
