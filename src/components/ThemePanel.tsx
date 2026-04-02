import type { Dispatch, SetStateAction } from 'react'
import type { CustomTheme } from '../config'

interface ThemePanelProps {
  open: boolean
  onClose: () => void
  theme: string
  customTheme: CustomTheme
  onPresetChange: (preset: string) => void
  onCustomThemeChange: Dispatch<SetStateAction<CustomTheme>>
  onReset: () => void
}

export default function ThemePanel({
  open,
  onClose,
  theme,
  customTheme,
  onPresetChange,
  onCustomThemeChange,
  onReset,
}: ThemePanelProps) {
  const update = (key: keyof CustomTheme, value: string | number) => {
    onCustomThemeChange(prev => ({ ...prev, [key]: value }))
  }

  return (
    <aside className={`theme-panel${open ? ' open' : ''}`}>
      <div className="theme-panel-header">
        <h3>Diagram Style</h3>
        <button className="theme-panel-close" title="Close" onClick={onClose}>&times;</button>
      </div>
      <div className="theme-panel-body">
        <section className="theme-section">
          <h4>Preset Theme</h4>
          <select value={theme} onChange={e => onPresetChange(e.target.value)}>
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
            <option value="dark">Dark</option>
            <option value="pastel">Pastel</option>
            <option value="corporate">Corporate</option>
          </select>
        </section>

        <section className="theme-section">
          <h4>Colors</h4>
          <div className="theme-field">
            <label>Primary fill</label>
            <input type="color" value={customTheme.primaryFill} onChange={e => update('primaryFill', e.target.value)} />
          </div>
          <div className="theme-field">
            <label>Secondary fill</label>
            <input type="color" value={customTheme.secondaryFill} onChange={e => update('secondaryFill', e.target.value)} />
          </div>
          <div className="theme-field">
            <label>Border / stroke</label>
            <input type="color" value={customTheme.borderColor} onChange={e => update('borderColor', e.target.value)} />
          </div>
          <div className="theme-field">
            <label>Edge / arrow</label>
            <input type="color" value={customTheme.edgeColor} onChange={e => update('edgeColor', e.target.value)} />
          </div>
          <div className="theme-field">
            <label>Text</label>
            <input type="color" value={customTheme.textColor} onChange={e => update('textColor', e.target.value)} />
          </div>
        </section>

        <section className="theme-section">
          <h4>Border Radius</h4>
          <div className="theme-field theme-field-range">
            <input
              type="range"
              min="0"
              max="20"
              value={customTheme.borderRadius}
              onChange={e => update('borderRadius', parseInt(e.target.value, 10))}
            />
            <span className="range-value">{customTheme.borderRadius}px</span>
          </div>
        </section>

        <section className="theme-section">
          <h4>Font Family</h4>
          <select value={customTheme.font} onChange={e => update('font', e.target.value)}>
            <option value="Inter, system-ui, sans-serif">Inter (Default)</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Courier New', monospace">Courier New</option>
            <option value="Arial, Helvetica, sans-serif">Arial</option>
            <option value="'Segoe UI', Tahoma, sans-serif">Segoe UI</option>
            <option value="Verdana, Geneva, sans-serif">Verdana</option>
          </select>
        </section>

        <section className="theme-section">
          <h4>Node Spacing</h4>
          <div className="theme-field theme-field-range">
            <input
              type="range"
              min="20"
              max="100"
              value={customTheme.nodeSpacing}
              onChange={e => update('nodeSpacing', parseInt(e.target.value, 10))}
            />
            <span className="range-value">{customTheme.nodeSpacing}</span>
          </div>
        </section>

        <section className="theme-section">
          <h4>Edge Style</h4>
          <select value={customTheme.edgeStyle} onChange={e => update('edgeStyle', e.target.value)}>
            <option value="basis">Curved (Default)</option>
            <option value="linear">Straight</option>
            <option value="stepBefore">Step</option>
          </select>
        </section>

        <button className="btn btn-secondary theme-reset-btn" onClick={onReset}>
          Reset to Preset Defaults
        </button>
      </div>
    </aside>
  )
}
