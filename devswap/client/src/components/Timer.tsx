import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, AlertCircle } from 'lucide-react'

interface TimerProps {
  deadline: number // days
  startedAt: string // ISO timestamp
}

const Timer = ({ deadline, startedAt }: TimerProps) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const start = new Date(startedAt).getTime()
      const deadlineMs = deadline * 24 * 60 * 60 * 1000 // Convert days to ms
      const end = start + deadlineMs
      const now = new Date().getTime()
      const difference = end - now

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds })
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [deadline, startedAt])

  if (!timeLeft) {
    return (
      <div className="flex items-center gap-2 text-text-secondary">
        <Clock size={16} />
        <span>Calculando...</span>
      </div>
    )
  }

  const isUrgent = timeLeft.days === 0 && timeLeft.hours < 24
  const isExpired = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex items-center gap-3 px-4 py-2 rounded-lg border ${
        isExpired
          ? 'bg-red-500/20 border-red-500/40 text-danger'
          : isUrgent
          ? 'bg-warning/20 border-warning/15 text-warning'
          : 'bg-primary/[0.06] border-primary/[0.08] text-primary'
      }`}
    >
      {isExpired ? (
        <AlertCircle size={18} />
      ) : (
        <Clock size={18} />
      )}
      <div className="flex items-center gap-2 font-mono">
        <span className="text-lg font-bold">
          {String(timeLeft.days).padStart(2, '0')}
        </span>
        <span className="text-sm">:</span>
        <span className="text-lg font-bold">
          {String(timeLeft.hours).padStart(2, '0')}
        </span>
        <span className="text-sm">:</span>
        <span className="text-lg font-bold">
          {String(timeLeft.minutes).padStart(2, '0')}
        </span>
        <span className="text-sm">:</span>
        <span className="text-lg font-bold">
          {String(timeLeft.seconds).padStart(2, '0')}
        </span>
      </div>
      <span className="text-xs opacity-70">
        {isExpired ? 'Prazo expirado' : isUrgent ? 'Urgente' : 'Restante'}
      </span>
    </motion.div>
  )
}

export default Timer
