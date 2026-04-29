import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, MonoText } from './ui'

export function PaymentReview({ data }) {
  const orders = useMemo(() => {
    if (!data) return []
    return data.orders.filter(o => o.order_status === 'payment_review')
  }, [data])

  return (
    <Panel>
      <PanelHeader
        left={<div className="text-[0.8125rem] font-semibold">Pedidos en payment_review</div>}
        right={<Badge color="red">{orders.length} bloqueados</Badge>}
      />
      <table className="w-full text-[0.75rem] border-collapse">
        <thead>
          <tr>
            {['Pedido', 'SKU', '€', 'Ciudad', 'Canal'].map(h => (
              <th key={h} className="text-left px-3 py-2 text-[10px] uppercase tracking-wider text-faint border-b border-white/[0.07] font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.order_id} className="hover:bg-s2 transition-colors border-b border-white/[0.04] last:border-0">
              <td className="px-3 py-2"><MonoText className="text-[0.6875rem]">{o.order_id}</MonoText></td>
              <td className="px-3 py-2"><MonoText className="text-[0.6875rem]">{o.sku}</MonoText></td>
              <td className="px-3 py-2"><MonoText className="text-[0.6875rem]">€{Number(o.order_value).toFixed(2)}</MonoText></td>
              <td className="px-3 py-2 text-[0.6875rem]">{o.shipping_city}</td>
              <td className="px-3 py-2"><Badge color="gray">{o.campaign_source}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}
