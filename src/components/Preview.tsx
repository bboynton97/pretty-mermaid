import { type Dispatch, type SetStateAction, useRef, useEffect, useCallback } from 'react'

interface PreviewProps {
  mermaidContainerRef: React.RefObject<HTMLDivElement | null>
  previewRef: React.RefObject<HTMLDivElement | null>
  zoomLevel: number
  panX: number
  panY: number
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomReset: () => void
  onZoomChange: Dispatch<SetStateAction<number>>
  onPanChange: (x: number, y: number) => void
}

export default function Preview({
  mermaidContainerRef,
  previewRef,
  zoomLevel,
  panX,
  panY,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onZoomChange,
  onPanChange,
}: PreviewProps) {
  const isPanningRef = useRef(false)
  const panStartRef = useRef({ x: 0, y: 0 })
  const panCurrentRef = useRef({ x: panX, y: panY })

  useEffect(() => {
    panCurrentRef.current = { x: panX, y: panY }
  }, [panX, panY])

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1
    onZoomChange(z => Math.min(Math.max(z * factor, 0.1), 5))
  }, [onZoomChange])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return
    isPanningRef.current = true
    panStartRef.current = {
      x: e.clientX - panCurrentRef.current.x,
      y: e.clientY - panCurrentRef.current.y,
    }
    previewRef.current?.classList.add('panning')
  }, [previewRef])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isPanningRef.current) return
      const newX = e.clientX - panStartRef.current.x
      const newY = e.clientY - panStartRef.current.y
      panCurrentRef.current = { x: newX, y: newY }
      onPanChange(newX, newY)
    }
    const handleMouseUp = () => {
      if (!isPanningRef.current) return
      isPanningRef.current = false
      previewRef.current?.classList.remove('panning')
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [onPanChange, previewRef])

  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel, previewRef])

  const transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`

  return (
    <div className="panel preview-panel">
      <div className="panel-header">
        <h2>Preview</h2>
        <div className="zoom-controls">
          <button className="zoom-btn" title="Zoom in" onClick={onZoomIn}>+</button>
          <span className="zoom-level">{Math.round(zoomLevel * 100)}%</span>
          <button className="zoom-btn" title="Zoom out" onClick={onZoomOut}>&minus;</button>
          <button className="zoom-btn" title="Reset zoom" onClick={onZoomReset}>&#x27F2;</button>
        </div>
      </div>
      <div
        id="preview"
        className="preview-content"
        ref={previewRef as React.RefObject<HTMLDivElement>}
        onMouseDown={handleMouseDown}
      >
        <div
          className="mermaid"
          ref={mermaidContainerRef as React.RefObject<HTMLDivElement>}
          style={{ transform }}
        />
      </div>
    </div>
  )
}
