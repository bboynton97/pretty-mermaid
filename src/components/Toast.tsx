import { useState, useEffect } from 'react'

interface ToastProps {
  message: string | null
}

export default function Toast({ message }: ToastProps) {
  const [visible, setVisible] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    if (message) {
      setText(message)
      requestAnimationFrame(() => setVisible(true))
    } else {
      setVisible(false)
    }
  }, [message])

  if (!message && !visible) return null

  return (
    <div className={`toast${visible ? ' show' : ''}`}>
      {text}
    </div>
  )
}
