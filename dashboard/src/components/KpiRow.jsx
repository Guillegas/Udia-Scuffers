export function KpiRow({ data }) {
  if (!data) {
    return (
      <div className="grid grid-cols-5 gap-2.5 mb-5">
        {Array(5).fill(0).map((_, i) => <KpiSkeleton key={i} />)}
      </div>
    )
  }

  const { orders, inventory, tickets, campaigns, customers } = data

  const totalOrders = orders.length
  const processing = orders.filter(o => o.order_status === 'processing').length
  const paymentReview = orders.filter(o => o.order_status === 'payment_review').length

  const criticalSkus = inventory.filter(i => Number(i.inventory_available_units) <= 3).length

  const urgentTickets = tickets.filter(t => t.support_ticket_urgency === 'urgent').length
  const highTickets = tickets.filter(t => t.support_ticket_urgency === 'high').length

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length
  const totalBudget = campaigns.reduce((s, c) => s + Number(c.budget_spent || 0), 0)

  const vips = customers.filter(c => c.is_vip === 'true')
  const avgClv = vips.length > 0
    ? Math.round(vips.reduce((s, c) => s + Number(c.customer_lifetime_value || 0), 0) / vips.length)
    : 0

  const kpis = [
    {
      label: 'Pedidos totales',
      value: totalOrders,
      color: 'text-info',
      sub: `${processing} procesando · ${paymentReview} payment_review`,
    },
    {
      label: 'Stock crítico',
      value: criticalSkus,
      color: 'text-danger',
      sub: `SKUs con ≤3u disponibles`,
    },
    {
      label: 'Tickets soporte',
      value: urgentTickets + highTickets,
      color: 'text-warn',
      sub: `${urgentTickets} urgentes · ${highTickets} high`,
    },
    {
      label: 'Campañas activas',
      value: activeCampaigns,
      color: 'text-purple',
      sub: `€${totalBudget.toLocaleString('es-ES')} gastados`,
    },
    {
      label: 'Clientes VIP',
      value: vips.length,
      color: 'text-success',
      sub: `CLV medio €${avgClv.toLocaleString('es-ES')}`,
    },
  ]

  return (
    <div className="grid grid-cols-5 gap-2.5 mb-5">
      {kpis.map(k => <KpiCard key={k.label} {...k} />)}
    </div>
  )
}

function KpiCard({ label, value, color, sub }) {
  return (
    <div className="bg-s1 border border-white/[0.07] rounded-lg px-4 py-3.5">
      <div className="text-[10px] uppercase tracking-widest text-muted mb-1">{label}</div>
      <div className={`font-mono text-[1.625rem] font-semibold leading-none ${color}`}>{value}</div>
      <div className="text-[10px] text-faint mt-1">{sub}</div>
    </div>
  )
}

function KpiSkeleton() {
  return (
    <div className="bg-s1 border border-white/[0.07] rounded-lg px-4 py-3.5">
      <div className="skeleton w-20 mb-2" />
      <div className="skeleton w-12 mb-2" style={{ height: '28px' }} />
      <div className="skeleton w-28" />
    </div>
  )
}
