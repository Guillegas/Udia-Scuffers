import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, MonoText } from './ui'

export function Inventory({ data }) {
  const items = useMemo(() => {
    if (!data) return []
    return [...data.inventory].sort((a, b) =>
      Number(a.inventory_available_units) - Number(b.inventory_available_units)
    )
  }, [data])

  const critical = items.filter(i => Number(i.inventory_available_units) <= 3).length
  const low      = items.filter(i => Number(i.inventory_available_units) > 3 && Number(i.inventory_available_units) <= 10).length
  const maxStock = Math.max(...items.map(i => Number(i.inventory_available_units)), 1)

  return (
    <Panel>
      <PanelHeader
        left={<div className="text-[0.8125rem] font-semibold">Inventario — stock disponible</div>}
        right={<>
          <Badge color="red">{critical} críticos</Badge>
          <Badge color="orange">{low} bajo</Badge>
        </>}
      />
      <div className="overflow-y-auto max-h-[260px]">
        {items.map(item => {
          const avail    = Number(item.inventory_available_units)
          const reserved = Number(item.inventory_reserved_units)
          const incoming = Number(item.inventory_incoming_units)
          const rate     = Number(item.sell_through_rate_last_hour)
          const pct      = Math.min(100, (avail / maxStock) * 100)
          const barColor = avail <= 3 ? '#ef4444' : avail <= 10 ? '#f59e0b' : '#22c55e'
          const txtColor = avail <= 3 ? 'text-danger' : avail <= 10 ? 'text-warn' : 'text-success'

          return (
            <div
              key={item.sku}
              className="grid items-center gap-2 px-3 py-2 border-b border-white/[0.04] hover:bg-s2 transition-colors"
              style={{ gridTemplateColumns: '130px 1fr 52px 1fr' }}
            >
              <div>
                <MonoText className="text-[0.6875rem]">{item.sku}</MonoText>
                <div className="text-[10px] text-muted mt-0.5 truncate">{item.product_name}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-14 h-1 bg-faint rounded-full overflow-hidden flex-shrink-0">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: barColor }}
                  />
                </div>
                <MonoText className={`text-[0.6875rem] min-w-[18px] ${txtColor}`}>{avail}</MonoText>
                <span className="text-[10px] text-faint">/{reserved}res</span>
              </div>
              <MonoText className="text-[10px] text-muted">{rate}/h</MonoText>
              <div>
                {incoming > 0 && item.inventory_incoming_eta && (
                  <span className="text-info text-[9px] font-mono">
                    +{incoming}u · {new Date(item.inventory_incoming_eta).toLocaleDateString('es-ES', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
