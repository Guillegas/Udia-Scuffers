import { Dot, Badge, MonoText } from './ui'

const CH_ICON = {
  instagram_dm: '📸',
  email:        '✉',
  chat:         '💬',
  research:     '🔍',
  report:       '📊',
  trend:        '📈',
}

export function AgentPanel({ config }) {
  const { name, badge, dotColor, badgeColor, metrics, steps, currentTask, queue, log } = config
  return (
    <div className="bg-s1 border border-white/[0.07] rounded-xl overflow-hidden">

      {/* Header */}
      <div className="px-4 py-3.5 border-b border-white/[0.07]">
        <div className="flex items-center gap-2 font-semibold text-[0.875rem] flex-wrap">
          <Dot color={dotColor} pulse />
          {name}
          <Badge color={badgeColor} className="ml-1">{badge}</Badge>
        </div>
        <div className="flex items-center gap-5 mt-2 flex-wrap">
          {metrics.map(m => (
            <div key={m.label} className="font-mono text-[10px] text-muted">
              <strong className="text-[#e8e8e8]">{m.value}</strong> {m.label}
            </div>
          ))}
        </div>
      </div>

      {/* Workflow steps */}
      <div className="px-4 py-3 border-b border-white/[0.07]">
        <div className="text-[10px] uppercase tracking-widest text-faint font-semibold mb-2.5">
          Flujo actual — {currentTask}
        </div>
        <div className="flex items-center">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center flex-1 relative">
              {i < steps.length - 1 && (
                <div
                  className="absolute top-2 left-1/2 w-full h-0.5"
                  style={{ background: step.status === 'done' ? '#22c55e' : '#333' }}
                />
              )}
              <div
                className={`w-4 h-4 rounded-full z-10 flex items-center justify-center text-[9px] font-bold
                  ${step.status === 'done'   ? 'bg-success text-black' :
                    step.status === 'active' ? 'bg-warn text-black pulse' :
                    'bg-faint text-muted'}`}
              >
                {step.status === 'done' ? '✓' : step.status === 'active' ? '▶' : '○'}
              </div>
              <div className="text-[9px] text-muted mt-1 text-center max-w-[60px] leading-tight">
                {step.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Queue */}
      <div className="flex flex-col">
        {queue.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.04] last:border-0 hover:bg-s2 transition-colors"
          >
            <div
              className="w-0.5 self-stretch rounded-full flex-shrink-0"
              style={{
                background: item.urgency === 'urgent' ? '#ef4444' :
                            item.urgency === 'high'   ? '#f59e0b' : '#3b82f6',
              }}
            />
            <MonoText className="text-[0.6875rem] min-w-[72px]">{item.id}</MonoText>
            <div className="flex-1 text-[0.6875rem] text-muted truncate">{item.desc}</div>
            <span className="text-[10px] text-muted flex-shrink-0">
              {CH_ICON[item.channel] || ''}
            </span>
            <QueueBadge status={item.status} />
          </div>
        ))}
      </div>

      {/* Log */}
      <div className="px-4 py-3 border-t border-white/[0.07] bg-black/30">
        <div className="text-[10px] uppercase tracking-widest text-faint font-semibold mb-1.5">
          Log de actividad
        </div>
        {log.map((line, i) => (
          <div key={i} className="font-mono text-[10px] text-muted py-px">
            <span className="text-faint">{line.ts}</span>{' '}
            <span className={
              line.type === 'ok'   ? 'text-success' :
              line.type === 'warn' ? 'text-warn' :
              'text-info'
            }>
              [{line.type.toUpperCase()}]
            </span>{' '}
            {line.msg}
          </div>
        ))}
      </div>

    </div>
  )
}

function QueueBadge({ status }) {
  const map = {
    active:    ['purple', 'Activo'],
    done:      ['green',  'Resuelto'],
    escalated: ['orange', 'Escalado'],
    pending:   ['gray',   'En cola'],
    hold:      ['orange', 'En espera'],
  }
  const [color, label] = map[status] || ['gray', status]
  return <Badge color={color} className="text-[9px]">{label}</Badge>
}
