import { useState, useEffect } from 'react'
import { Dot } from './ui'

export function TopBar() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const fmt = time.toLocaleString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })

  return (
    <div className="flex items-center justify-between mb-7">
      <div className="flex items-center gap-3">
        <svg width="30" height="30" viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="6" fill="#ff3c00"/>
          <path d="M7 19l4-10 3 7 3-7 4 10" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div>
          <div className="font-bold text-[0.8125rem] tracking-widest uppercase">
            Scuffers<span className="text-brand ml-0.5">·</span>Ops
          </div>
          <div className="font-mono text-[10px] text-muted mt-0.5">
            CONTROL TOWER — {fmt.toUpperCase()}
          </div>
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <StatusPill color="orange" pulse>LANZAMIENTO CÁPSULA ACTIVO</StatusPill>
        <StatusPill color="purple" pulse>2 AGENTES N8N ACTIVOS</StatusPill>
      </div>
    </div>
  )
}

function StatusPill({ color, pulse, children }) {
  return (
    <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted bg-s1 border border-white/[0.07] rounded-full px-2.5 py-1">
      <Dot color={color} pulse={pulse} />
      {children}
    </div>
  )
}
