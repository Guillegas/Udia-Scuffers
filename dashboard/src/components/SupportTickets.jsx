import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, Dot, MonoText } from './ui'

const URG_COLOR = { urgent: 'red', high: 'orange', medium: 'blue', low: 'gray' }
const URG_BAR   = { urgent: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#333' }
const CH_ICON   = { instagram_dm: '📸', email: '✉', chat: '💬' }
const URG_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 }

export function SupportTickets({ data }) {
  const tickets = useMemo(() => {
    if (!data) return []
    return [...data.tickets].sort((a, b) =>
      (URG_ORDER[a.support_ticket_urgency] ?? 9) - (URG_ORDER[b.support_ticket_urgency] ?? 9)
    )
  }, [data])

  const urgent = tickets.filter(t => t.support_ticket_urgency === 'urgent').length
  const high   = tickets.filter(t => t.support_ticket_urgency === 'high').length

  return (
    <Panel>
      <PanelHeader
        left={<>
          <Dot color="orange" pulse />
          <div className="text-[0.8125rem] font-semibold">Tickets de soporte</div>
        </>}
        right={<>
          <Badge color="red">{urgent} urgent</Badge>
          <Badge color="orange">{high} high</Badge>
        </>}
      />
      <div className="overflow-y-auto max-h-[280px]">
        {tickets.map(t => (
          <div
            key={t.ticket_id}
            className="flex items-start gap-2.5 px-3 py-2.5 border-b border-white/[0.04] hover:bg-s2 transition-colors cursor-default"
          >
            <div
              className="w-0.5 rounded-full self-stretch flex-shrink-0 mt-0.5"
              style={{ background: URG_BAR[t.support_ticket_urgency] || '#333' }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <MonoText className="text-[0.6875rem]">{t.ticket_id}</MonoText>
                <MonoText className="text-[0.6875rem] text-muted">{t.order_id}</MonoText>
                <span className="text-[10px] text-muted">
                  {CH_ICON[t.channel] || '?'} {t.channel}
                </span>
              </div>
              <div className="text-[0.6875rem] text-muted truncate">{t.support_ticket_message}</div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <Badge color={URG_COLOR[t.support_ticket_urgency] || 'gray'}>
                {t.support_ticket_urgency}
              </Badge>
              <span className={`text-[10px] ${t.support_ticket_sentiment === 'negative' ? 'text-danger' : 'text-faint'}`}>
                {t.support_ticket_sentiment}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}
