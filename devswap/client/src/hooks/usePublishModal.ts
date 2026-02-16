import { useState, useEffect } from 'react'

export const usePublishModal = () => {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleOpenModal = () => setIsOpen(true)
    window.addEventListener('openPublishModal', handleOpenModal)
    return () => window.removeEventListener('openPublishModal', handleOpenModal)
  }, [])

  return { isOpen, setIsOpen }
}
