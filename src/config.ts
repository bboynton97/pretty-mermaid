export interface CustomTheme {
  primaryFill: string
  secondaryFill: string
  borderColor: string
  edgeColor: string
  textColor: string
  borderRadius: number
  font: string
  nodeSpacing: number
  edgeStyle: string
}

export interface PresetColors {
  primaryFill: string
  secondaryFill: string
  borderColor: string
  edgeColor: string
  textColor: string
}

export const CONFIG = {
  DEBOUNCE_MS: 400,
  STORAGE_KEY_THEME: 'pretty-mermaid-theme',
  STORAGE_KEY_CODE: 'pretty-mermaid-code',
  STORAGE_KEY_CUSTOM: 'pretty-mermaid-custom-theme',
  TOAST_DURATION_MS: 2500,
} as const

export const PRESET_COLORS: Record<string, PresetColors> = {
  modern:    { primaryFill: '#6366f1', secondaryFill: '#f1f5f9', borderColor: '#c7d2fe', edgeColor: '#94a3b8', textColor: '#1e293b' },
  minimal:   { primaryFill: '#171717', secondaryFill: '#f5f5f5', borderColor: '#d4d4d4', edgeColor: '#737373', textColor: '#171717' },
  dark:      { primaryFill: '#818cf8', secondaryFill: '#334155', borderColor: '#64748b', edgeColor: '#94a3b8', textColor: '#f1f5f9' },
  pastel:    { primaryFill: '#f0abfc', secondaryFill: '#fbcfe8', borderColor: '#e879f9', edgeColor: '#c084fc', textColor: '#701a75' },
  corporate: { primaryFill: '#3182ce', secondaryFill: '#e2e8f0', borderColor: '#90cdf4', edgeColor: '#4a5568', textColor: '#1a365d' },
}

export type ThemeName = 'modern' | 'minimal' | 'dark' | 'pastel' | 'corporate'

export function getDefaultCustomTheme(preset: string): CustomTheme {
  const colors = PRESET_COLORS[preset] || PRESET_COLORS.modern
  return {
    primaryFill: colors.primaryFill,
    secondaryFill: colors.secondaryFill,
    borderColor: colors.borderColor,
    edgeColor: colors.edgeColor,
    textColor: colors.textColor,
    borderRadius: 10,
    font: 'Inter, system-ui, sans-serif',
    nodeSpacing: 50,
    edgeStyle: 'basis',
  }
}

export const DEFAULT_DIAGRAM = `flowchart TD
    A[📦 Start Project] --> B{Choose Framework?}
    B -->|React| C[⚛️ Create React App]
    B -->|Vue| D[💚 Vue CLI]
    B -->|Vanilla| E[📝 Plain HTML/CSS/JS]

    C --> F[Install Dependencies]
    D --> F
    E --> G[Start Coding!]

    F --> H[Configure Build Tools]
    H --> G

    G --> I{Tests Passing?}
    I -->|Yes| J[🚀 Deploy!]
    I -->|No| K[🔧 Debug]
    K --> G

    J --> L[🎉 Success!]

    style A fill:#6366f1,stroke:#4f46e5,color:#fff
    style L fill:#10b981,stroke:#059669,color:#fff
    style K fill:#f59e0b,stroke:#d97706,color:#fff`

export function getMermaidConfig(theme: string, customTheme: CustomTheme) {
  const themeMap: Record<string, string> = {
    modern: 'default',
    minimal: 'neutral',
    dark: 'dark',
    pastel: 'default',
    corporate: 'default',
  }

  const spacing = customTheme.nodeSpacing

  return {
    startOnLoad: false,
    theme: themeMap[theme] || 'default',
    securityLevel: 'loose' as const,
    fontFamily: customTheme.font,
    flowchart: {
      htmlLabels: true,
      curve: customTheme.edgeStyle,
      padding: 20,
      nodeSpacing: spacing,
      rankSpacing: spacing,
    },
    sequence: {
      diagramMarginX: 20,
      diagramMarginY: 20,
      actorMargin: spacing,
      boxMargin: 10,
    },
  }
}
