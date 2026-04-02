import { useState, useRef, useCallback, useEffect } from 'react'
import mermaid from 'mermaid'
import { CONFIG, DEFAULT_DIAGRAM, getDefaultCustomTheme, getMermaidConfig } from './config'
import type { CustomTheme } from './config'
import Header from './components/Header'
import Editor from './components/Editor'
import Preview from './components/Preview'
import ThemePanel from './components/ThemePanel'
import Toast from './components/Toast'

function loadFromStorage(key: string, fallback: string): string {
  try {
    const val = localStorage.getItem(key)
    return val !== null ? val : fallback
  } catch {
    return fallback
  }
}

function loadJsonFromStorage<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key)
    return val ? (JSON.parse(val) as T) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => loadFromStorage(CONFIG.STORAGE_KEY_THEME, 'modern'))
  const [customTheme, setCustomTheme] = useState<CustomTheme>(() =>
    loadJsonFromStorage<CustomTheme>(CONFIG.STORAGE_KEY_CUSTOM, getDefaultCustomTheme(
      loadFromStorage(CONFIG.STORAGE_KEY_THEME, 'modern')
    ))
  )
  const [code, setCode] = useState(() => loadFromStorage(CONFIG.STORAGE_KEY_CODE, DEFAULT_DIAGRAM))
  const [error, setError] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)

  const diagramIdRef = useRef(0)
  const mermaidContainerRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = setTimeout(() => setToast(null), CONFIG.TOAST_DURATION_MS)
  }, [])

  // Persist theme
  useEffect(() => {
    localStorage.setItem(CONFIG.STORAGE_KEY_THEME, theme)
  }, [theme])

  // Persist custom theme
  useEffect(() => {
    localStorage.setItem(CONFIG.STORAGE_KEY_CUSTOM, JSON.stringify(customTheme))
  }, [customTheme])

  // Persist code
  useEffect(() => {
    localStorage.setItem(CONFIG.STORAGE_KEY_CODE, code)
  }, [code])

  // Style the rendered SVG
  const styleSvg = useCallback((ct: CustomTheme) => {
    const container = mermaidContainerRef.current
    if (!container) return
    const svg = container.querySelector('svg')
    if (!svg) return

    const r = ct.borderRadius
    svg.style.maxWidth = '100%'
    svg.style.height = 'auto'

    svg.querySelectorAll<SVGRectElement>('.node rect').forEach(rect => {
      rect.setAttribute('rx', String(r))
      rect.setAttribute('ry', String(r))
    })

    svg.querySelectorAll<SVGElement>('.node rect, .node circle, .node ellipse, .node polygon').forEach(shape => {
      shape.setAttribute('stroke', ct.borderColor)
    })

    svg.querySelectorAll<SVGElement>('.node.default > rect, .node.default > polygon').forEach(shape => {
      shape.setAttribute('fill', ct.secondaryFill)
    })

    svg.querySelectorAll<HTMLElement>('.nodeLabel, .label, .edgeLabel span').forEach(label => {
      label.style.color = ct.textColor
    })
    svg.querySelectorAll<SVGTextElement>('text').forEach(t => {
      t.setAttribute('fill', ct.textColor)
    })

    svg.querySelectorAll<SVGPathElement>('.edgePath .path, .flowchart-link').forEach(path => {
      path.setAttribute('stroke', ct.edgeColor)
    })

    svg.querySelectorAll<SVGElement>('marker path, .marker').forEach(m => {
      m.setAttribute('fill', ct.edgeColor)
      m.setAttribute('stroke', ct.edgeColor)
    })

    let defs = svg.querySelector('defs')
    if (!defs) {
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
      svg.insertBefore(defs, svg.firstChild)
    }
    if (!defs.querySelector('#pretty-shadow')) {
      defs.innerHTML += `
        <filter id="pretty-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.1"/>
        </filter>
      `
    }
    svg.querySelectorAll<SVGGElement>('.node').forEach(node => {
      node.style.filter = 'url(#pretty-shadow)'
    })
  }, [])

  // Render diagram
  const renderDiagram = useCallback(async (codeText: string, _themeVal: string, ct: CustomTheme) => {
    const container = mermaidContainerRef.current
    if (!container) return

    const trimmed = codeText.trim()
    if (!trimmed) {
      container.innerHTML = '<p style="color: var(--text-muted);">Enter Mermaid code to see your diagram</p>'
      setError(null)
      return
    }

    try {
      await mermaid.parse(trimmed)
      setError(null)

      diagramIdRef.current++
      const id = `mermaid-diagram-${diagramIdRef.current}`
      const { svg } = await mermaid.render(id, trimmed)
      container.innerHTML = svg
      styleSvg(ct)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid Mermaid syntax')
    }
  }, [styleSvg])

  // Initialize mermaid and render on mount + when dependencies change
  useEffect(() => {
    mermaid.initialize(getMermaidConfig(theme, customTheme))
    renderDiagram(code, theme, customTheme)
  }, [theme, customTheme, code, renderDiagram])

  // Export helpers
  const getSvgContent = useCallback((): string | null => {
    const container = mermaidContainerRef.current
    if (!container) return null
    const svg = container.querySelector('svg')
    if (!svg) {
      showToast('No diagram to export!')
      return null
    }
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')

    const preview = previewRef.current
    const bgColor = preview
      ? getComputedStyle(preview).getPropertyValue('--mermaid-bg').trim() || '#ffffff'
      : '#ffffff'
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('width', '100%')
    rect.setAttribute('height', '100%')
    rect.setAttribute('fill', bgColor)
    clone.insertBefore(rect, clone.firstChild)

    return new XMLSerializer().serializeToString(clone)
  }, [showToast])

  const exportAsPng = useCallback(async () => {
    const svgContent = getSvgContent()
    if (!svgContent) return

    const svg = mermaidContainerRef.current!.querySelector('svg')!
    const bbox = svg.getBBox()
    const width = bbox.width + 40
    const height = bbox.height + 40

    const canvas = document.createElement('canvas')
    const scale = 2
    canvas.width = width * scale
    canvas.height = height * scale
    const ctx = canvas.getContext('2d')!
    ctx.scale(scale, scale)

    const img = new Image()
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    img.onload = () => {
      const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--mermaid-bg').trim() || '#ffffff'
      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 20, 20)

      const link = document.createElement('a')
      link.download = 'diagram.png'
      link.href = canvas.toDataURL('image/png')
      link.click()

      URL.revokeObjectURL(url)
      showToast('PNG downloaded!')
    }

    img.onerror = () => {
      showToast('Failed to generate PNG')
      URL.revokeObjectURL(url)
    }

    img.src = url
  }, [getSvgContent, showToast])

  const exportAsSvg = useCallback(() => {
    const svgContent = getSvgContent()
    if (!svgContent) return

    const blob = new Blob([svgContent], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = 'diagram.svg'
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
    showToast('SVG downloaded!')
  }, [getSvgContent, showToast])

  const copySvgToClipboard = useCallback(async () => {
    const svgContent = getSvgContent()
    if (!svgContent) return

    try {
      await navigator.clipboard.writeText(svgContent)
      showToast('SVG copied to clipboard!')
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = svgContent
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      showToast('SVG copied to clipboard!')
    }
  }, [getSvgContent, showToast])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        showToast('Auto-saved!')
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
        e.preventDefault()
        copySvgToClipboard()
      }
      if (e.key === 'Escape' && panelOpen) {
        setPanelOpen(false)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [panelOpen, copySvgToClipboard, showToast])

  const handlePresetChange = (preset: string) => {
    setTheme(preset)
    setCustomTheme(getDefaultCustomTheme(preset))
  }

  const handleResetTheme = () => {
    setCustomTheme(getDefaultCustomTheme(theme))
    showToast('Reset to preset defaults')
  }

  const handleZoomIn = () => setZoomLevel(z => Math.min(z * 1.25, 5))
  const handleZoomOut = () => setZoomLevel(z => Math.max(z / 1.25, 0.1))
  const handleZoomReset = () => { setZoomLevel(1); setPanX(0); setPanY(0) }

  return (
    <div className={`app${panelOpen ? ' panel-open' : ''}`} data-theme={theme}>
      <Header
        onExportPng={exportAsPng}
        onExportSvg={exportAsSvg}
        onCopySvg={copySvgToClipboard}
        onTogglePanel={() => setPanelOpen(p => !p)}
      />

      <main className="main">
        <Editor
          code={code}
          onChange={setCode}
          error={error}
        />

        <Preview
          mermaidContainerRef={mermaidContainerRef}
          previewRef={previewRef}
          zoomLevel={zoomLevel}
          panX={panX}
          panY={panY}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onZoomReset={handleZoomReset}
          onZoomChange={setZoomLevel}
          onPanChange={(x: number, y: number) => { setPanX(x); setPanY(y) }}
        />
      </main>

      <footer className="footer">
        <p>Made with &#9829; for beautiful diagrams</p>
      </footer>

      <ThemePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        theme={theme}
        customTheme={customTheme}
        onPresetChange={handlePresetChange}
        onCustomThemeChange={setCustomTheme}
        onReset={handleResetTheme}
      />

      <Toast message={toast} />
    </div>
  )
}
