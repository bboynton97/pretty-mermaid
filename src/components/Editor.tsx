import { useRef, useEffect, useCallback } from 'react'
import { CONFIG } from '../config'

interface EditorProps {
  code: string
  onChange: (code: string) => void
  error: string | null
}

export default function Editor({ code, onChange, error }: EditorProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleInput = useCallback((e: React.FormEvent<HTMLTextAreaElement>) => {
    const value = e.currentTarget.value
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onChange(value)
    }, CONFIG.DEBOUNCE_MS)
  }, [onChange])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <div className="panel editor-panel">
      <div className="panel-header">
        <h2>Mermaid Code</h2>
      </div>
      <textarea
        id="editor"
        spellCheck={false}
        placeholder="Enter your Mermaid diagram code here..."
        defaultValue={code}
        onInput={handleInput}
      />
      {error && (
        <div className="error-display">
          &#9888;&#65039; {error}
        </div>
      )}
    </div>
  )
}
