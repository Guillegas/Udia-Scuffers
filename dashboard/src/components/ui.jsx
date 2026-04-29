export function Badge({ color = 'gray', children, className = '' }) {
  const colors = {
    red:    'bg-danger/10 text-danger',
    orange: 'bg-warn/10 text-warn',
    green:  'bg-success/10 text-success',
    blue:   'bg-info/10 text-info',
    purple: 'bg-purple/10 text-purple',
    gray:   'bg-white/5 text-muted',
    brand:  'bg-brand/10 text-brand',
  }
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap ${colors[color] ?? colors.gray} ${className}`}>
      {children}
    </span>
  )
}

export function Dot({ color = 'green', pulse = false }) {
  const colors = {
    green:  'bg-success shadow-[0_0_6px_#22c55e]',
    orange: 'bg-warn shadow-[0_0_6px_#f59e0b]',
    red:    'bg-danger shadow-[0_0_6px_#ef4444]',
    purple: 'bg-purple shadow-[0_0_6px_#a855f7]',
    blue:   'bg-info shadow-[0_0_6px_#3b82f6]',
  }
  return (
    <span className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors[color] ?? colors.green} ${pulse ? 'pulse' : ''}`} />
  )
}

export function Panel({ children, className = '' }) {
  return (
    <div className={`bg-s1 border border-white/[0.07] rounded-xl overflow-hidden ${className}`}>
      {children}
    </div>
  )
}

export function PanelHeader({ left, right }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] gap-3">
      <div className="flex items-center gap-2 min-w-0">{left}</div>
      <div className="flex items-center gap-2 flex-shrink-0">{right}</div>
    </div>
  )
}

export function Skeleton({ w = 'w-20' }) {
  return <span className={`skeleton ${w}`} />
}

export function MonoText({ children, className = '' }) {
  return <span className={`font-mono ${className}`}>{children}</span>
}
