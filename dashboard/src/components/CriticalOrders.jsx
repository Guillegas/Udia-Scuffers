import { useMemo } from 'react'
import { useShipping } from '../hooks/useShipping'
import { Panel, PanelHeader, Badge, Dot, Skeleton, MonoText } from './ui'

const SEG_COLOR = {
  vip_customer:    'orange',
  at_risk_customer:'red',
  loyal_customer:  'blue',
  repeat_customer: 'gray',
  new_customer:    'gray',
}

const STATUS_MAP = {
  out_for_delivery: ['blue',   'En reparto'],
  delivered:        ['green',  'Entregado'],
  in_transit:       ['gray',   'En tránsito'],
  processing:       ['gray',   'Procesando'],
  pending:          ['gray',   'Pendiente'],
  delayed:          ['orange', 'Retraso'],
  failed_delivery:  ['red',    'Fallo'],
  returned:         ['red',    'Devuelto'],
}

export function CriticalOrders({ data }) {
  const criticalOrders = useMemo(() => {
    if (!data) return []
    const { orders, inventory } = data
    const lowStock = new Set(
      inventory
        .filter(i => Number(i.inventory_available_units) <= 10)
        .map(i => i.sku)
    )
    return orders
      .filter(o => lowStock.has(o.sku) && ['processing', 'paid', 'payment_review'].includes(o.order_status))
      .slice(0, 8)
  }, [data])

  const criticalIds = useMemo(() => criticalOrders.map(o => o.order_id), [criticalOrders])
  const ordersById = useMemo(() => Object.fromEntries(criticalOrders.map(o => [o.order_id, o])), [criticalOrders])

  const { results, loading, lastUpdate, refresh } = useShipping(criticalIds)

  const ts = lastUpdate
    ? lastUpdate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—'

  return (
    <Panel>
      <PanelHeader
        left={<>
          <Dot color="red" pulse />
          <div>
            <div className="text-[0.8125rem] font-semibold">Pedidos críticos — estado de envío</div>
            <div className="text-[10px] text-muted">API Supabase · polling 60s</div>
          </div>
        </>}
        right={<>
          <Badge color="red">{criticalIds.length}</Badge>
          <button
            onClick={refresh}
            disabled={loading}
            className="font-mono text-[10px] text-muted border border-white/[0.07] rounded px-2 py-0.5 hover:text-[#e8e8e8] hover:border-muted transition-colors disabled:opacity-40 cursor-pointer"
          >↻</button>
        </>}
      />
      <div
        className="grid text-[10px] uppercase tracking-wider text-faint font-semibold px-3 py-1.5 border-b border-white/[0.07] bg-white/[0.02]"
        style={{ gridTemplateColumns: '110px 1fr 90px 120px 72px' }}
      >
        <span>Pedido</span>
        <span>SKU · Seg.</span>
        <span>Entrega</span>
        <span>Estado envío</span>
        <span>Riesgo</span>
      </div>
      <div className="overflow-y-auto max-h-[300px]">
        {criticalIds.map(id => (
          <OrderRow
            key={id}
            id={id}
            order={ordersById[id]}
            result={results[id]}
            loading={loading && !results[id]}
          />
        ))}
      </div>
      <div className="flex items-center justify-between px-4 py-2 border-t border-white/[0.07] bg-white/[0.01]">
        <span className="font-mono text-[10px] text-faint">Actualizado: {ts}</span>
        <span className="font-mono text-[10px] text-faint">lkuutmnykcnbfmbpopcu.functions.supabase.co</span>
      </div>
    </Panel>
  )
}

function OrderRow({ id, order, result, loading }) {
  const seg = order?.customer_segment || ''
  const segLabel = seg.replace('_customer', '')
  const segColor = SEG_COLOR[seg] || 'gray'

  const shippingStatus = result?.data?.shipping_status
  const [statusColor, statusLabel] = STATUS_MAP[shippingStatus] || ['gray', shippingStatus || '—']
  const risk = result?.data?.delay_risk ?? null
  const riskPct = risk !== null ? Math.round(risk * 100) : null
  const riskColor = risk >= 0.6 ? '#ef4444' : risk >= 0.3 ? '#f59e0b' : '#22c55e'

  const deliveryDate = result?.data?.estimated_delivery_date
    ? new Date(result.data.estimated_delivery_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
    : '—'

  return (
    <div
      className="grid items-center gap-2 px-3 py-2.5 border-b border-white/[0.04] hover:bg-s2 transition-colors"
      style={{ gridTemplateColumns: '110px 1fr 90px 120px 72px' }}
    >
      <MonoText className="text-[0.6875rem]">{id}</MonoText>
      <div>
        <MonoText className="text-[0.6875rem]">{order?.sku || '—'}</MonoText>
        <div className="mt-0.5"><Badge color={segColor}>{segLabel}</Badge></div>
      </div>
      <MonoText className="text-[0.6875rem]">
        {loading ? <Skeleton w="w-14" /> : deliveryDate}
      </MonoText>
      <div className="flex items-center gap-1 flex-wrap">
        {loading ? <Skeleton w="w-20" /> : (
          <>
            <Badge color={statusColor}>{statusLabel}</Badge>
            {result?.data?.requires_manual_review && (
              <Badge color="red" className="text-[9px]">REVISAR</Badge>
            )}
            {result?.error && (
              <span className="text-danger text-[0.6875rem]">{result.error}</span>
            )}
          </>
        )}
      </div>
      <div>
        {loading || riskPct === null ? <Skeleton w="w-10" /> : (
          <div className="flex items-center gap-1.5">
            <div className="w-14 h-1 bg-faint rounded-full overflow-hidden flex-shrink-0">
              <div className="h-full rounded-full" style={{ width: `${riskPct}%`, background: riskColor }} />
            </div>
            <MonoText className="text-[10px] text-muted">{riskPct}%</MonoText>
          </div>
        )}
      </div>
    </div>
  )
}
