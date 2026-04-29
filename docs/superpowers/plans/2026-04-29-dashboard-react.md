# Scuffers Ops Control Tower — React Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar `control-tower.html` por una app Vite + React + Tailwind que usa datos reales de los CSVs y la API de Supabase.

**Architecture:** App SPA en `/Users/guillegas/Desktop/Scuffers/dashboard/`. Los CSVs se copian a `public/data/` y se cargan con PapaParse al montar. La API de Supabase se consulta con polling de 60s para los pedidos críticos (los de mayor riesgo de stock).

**Tech Stack:** Vite 5, React 18, Tailwind CSS 3, PapaParse, Fetch API nativa.

---

### Task 1: Scaffold Vite + React + Tailwind

**Files:**
- Create: `dashboard/` (directorio del proyecto)
- Create: `dashboard/tailwind.config.js`
- Create: `dashboard/src/index.css`

- [ ] **Step 1: Crear proyecto Vite**

```bash
cd /Users/guillegas/Desktop/Scuffers
npm create vite@latest dashboard -- --template react
cd dashboard
npm install
```

- [ ] **Step 2: Instalar dependencias**

```bash
npm install papaparse
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 3: Configurar tailwind.config.js**

Reemplazar contenido de `dashboard/tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0a',
        s1: '#111111',
        s2: '#161616',
        s3: '#1c1c1c',
        brand: '#ff3c00',
        danger: '#ef4444',
        warn: '#f59e0b',
        success: '#22c55e',
        info: '#3b82f6',
        purple: '#a855f7',
        muted: '#777777',
        faint: '#333333',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderColor: {
        DEFAULT: 'rgba(255,255,255,0.07)',
        faint: 'rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Configurar src/index.css**

Reemplazar contenido de `dashboard/src/index.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

* { box-sizing: border-box; }

@layer base {
  body {
    @apply bg-bg text-[#e8e8e8] font-sans text-[0.8125rem] leading-relaxed;
    -webkit-font-smoothing: antialiased;
  }
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}
.pulse { animation: pulse-dot 2s ease-in-out infinite; }

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.skeleton {
  height: 11px;
  border-radius: 3px;
  background: linear-gradient(90deg, #333 25%, #242424 50%, #333 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
```

- [ ] **Step 5: Copiar CSVs a public/data/**

```bash
mkdir -p dashboard/public/data
cp candidate_csvs/orders.csv dashboard/public/data/
cp candidate_csvs/order_items.csv dashboard/public/data/
cp candidate_csvs/customers.csv dashboard/public/data/
cp candidate_csvs/inventory.csv dashboard/public/data/
cp candidate_csvs/support_tickets.csv dashboard/public/data/
cp candidate_csvs/campaigns.csv dashboard/public/data/
```

- [ ] **Step 6: Commit**

```bash
cd dashboard
git add -A
git commit -m "feat: scaffold Vite React Tailwind dashboard"
```

---

### Task 2: Hook useCsvData

**Files:**
- Create: `dashboard/src/hooks/useCsvData.js`

- [ ] **Step 1: Crear hook**

Crear `dashboard/src/hooks/useCsvData.js`:

```js
import { useState, useEffect } from 'react'
import Papa from 'papaparse'

const parseCSV = (url) =>
  new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (r) => resolve(r.data),
      error: reject,
    })
  })

export function useCsvData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      parseCSV('/data/orders.csv'),
      parseCSV('/data/customers.csv'),
      parseCSV('/data/inventory.csv'),
      parseCSV('/data/support_tickets.csv'),
      parseCSV('/data/campaigns.csv'),
      parseCSV('/data/order_items.csv'),
    ]).then(([orders, customers, inventory, tickets, campaigns, orderItems]) => {
      setData({ orders, customers, inventory, tickets, campaigns, orderItems })
      setLoading(false)
    })
  }, [])

  return { data, loading }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useCsvData.js
git commit -m "feat: add useCsvData hook with PapaParse"
```

---

### Task 3: Hook useShipping

**Files:**
- Create: `dashboard/src/hooks/useShipping.js`

- [ ] **Step 1: Crear hook**

Crear `dashboard/src/hooks/useShipping.js`:

```js
import { useState, useEffect, useCallback } from 'react'

const API_BASE = 'https://lkuutmnykcnbfmbpopcu.functions.supabase.co/api/shipping-status'
const CANDIDATE = 'SCF-2026-7353'

export function useShipping(orderIds) {
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)

  const fetchAll = useCallback(async () => {
    if (!orderIds?.length) return
    setLoading(true)
    const settled = await Promise.allSettled(
      orderIds.map((id) =>
        fetch(`${API_BASE}/${id}`, { headers: { 'X-Candidate-Id': CANDIDATE } })
          .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
          .then((d) => ({ id, data: d }))
          .catch((e) => ({ id, error: e.message }))
      )
    )
    const map = {}
    settled.forEach((s) => {
      if (s.status === 'fulfilled') map[s.value.id] = s.value
    })
    setResults(map)
    setLastUpdate(new Date())
    setLoading(false)
  }, [orderIds?.join(',')])

  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 60_000)
    return () => clearInterval(interval)
  }, [fetchAll])

  return { results, loading, lastUpdate, refresh: fetchAll }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useShipping.js
git commit -m "feat: add useShipping hook with 60s polling"
```

---

### Task 4: Componentes UI base (Badge, Dot, Panel, Skeleton)

**Files:**
- Create: `dashboard/src/components/ui.jsx`

- [ ] **Step 1: Crear componentes base**

Crear `dashboard/src/components/ui.jsx`:

```jsx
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
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap ${colors[color]} ${className}`}>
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
    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors[color]} ${pulse ? 'pulse' : ''}`} />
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
      <div className="flex items-center gap-2">{left}</div>
      <div className="flex items-center gap-2 flex-shrink-0">{right}</div>
    </div>
  )
}

export function Skeleton({ w = 'w-20' }) {
  return <div className={`skeleton ${w} h-2.5 rounded`} />
}

export function MonoText({ children, className = '' }) {
  return <span className={`font-mono ${className}`}>{children}</span>
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ui.jsx
git commit -m "feat: add base UI components"
```

---

### Task 5: TopBar

**Files:**
- Create: `dashboard/src/components/TopBar.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/TopBar.jsx`:

```jsx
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
          <div className="font-mono text-[10px] text-muted mt-0.5">CONTROL TOWER — {fmt.toUpperCase()}</div>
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TopBar.jsx
git commit -m "feat: add TopBar with live clock"
```

---

### Task 6: KpiRow

**Files:**
- Create: `dashboard/src/components/KpiRow.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/KpiRow.jsx`:

```jsx
export function KpiRow({ data }) {
  if (!data) return <div className="grid grid-cols-5 gap-2.5 mb-5">{Array(5).fill(0).map((_, i) => <KpiSkeleton key={i} />)}</div>

  const { orders, inventory, tickets, campaigns, customers } = data

  const totalOrders = orders.length
  const processing = orders.filter(o => o.order_status === 'processing').length
  const paymentReview = orders.filter(o => o.order_status === 'payment_review').length

  const criticalSkus = inventory.filter(i => Number(i.inventory_available_units) <= 3).length
  const lowSkus = inventory.filter(i => Number(i.inventory_available_units) > 3 && Number(i.inventory_available_units) <= 10).length

  const urgentTickets = tickets.filter(t => t.support_ticket_urgency === 'urgent').length
  const highTickets = tickets.filter(t => t.support_ticket_urgency === 'high').length

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length
  const totalBudget = campaigns.reduce((s, c) => s + Number(c.budget_spent || 0), 0)

  const vips = customers.filter(c => c.is_vip === 'true').length
  const avgClv = vips > 0
    ? (customers.filter(c => c.is_vip === 'true').reduce((s, c) => s + Number(c.customer_lifetime_value || 0), 0) / vips).toFixed(0)
    : 0

  const kpis = [
    { label: 'Pedidos totales', value: totalOrders, color: 'text-info', sub: `${processing} procesando · ${paymentReview} payment_review` },
    { label: 'Stock crítico', value: criticalSkus, color: 'text-danger', sub: `${lowSkus} bajo · SKUs en riesgo` },
    { label: 'Tickets soporte', value: urgentTickets + highTickets, color: 'text-warn', sub: `${urgentTickets} urgentes · ${highTickets} high` },
    { label: 'Campañas activas', value: activeCampaigns, color: 'text-purple', sub: `€${totalBudget.toLocaleString('es-ES')} gastados` },
    { label: 'Clientes VIP', value: vips, color: 'text-success', sub: `CLV medio €${Number(avgClv).toLocaleString('es-ES')}` },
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
      <div className="skeleton w-12 h-7 mb-2" />
      <div className="skeleton w-28" />
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/KpiRow.jsx
git commit -m "feat: add KpiRow with real CSV calculations"
```

---

### Task 7: CriticalOrders

**Files:**
- Create: `dashboard/src/components/CriticalOrders.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/CriticalOrders.jsx`:

```jsx
import { useMemo } from 'react'
import { useShipping } from '../hooks/useShipping'
import { Panel, PanelHeader, Badge, Dot, Skeleton, MonoText } from './ui'

const SEG_COLOR = {
  vip_customer: 'orange', at_risk_customer: 'red',
  loyal_customer: 'blue', repeat_customer: 'gray', new_customer: 'gray',
}

const STATUS_MAP = {
  out_for_delivery: ['blue', 'En reparto'],
  delivered:        ['green', 'Entregado'],
  in_transit:       ['gray', 'En tránsito'],
  processing:       ['gray', 'Procesando'],
  pending:          ['gray', 'Pendiente'],
  delayed:          ['orange', 'Retraso'],
  failed_delivery:  ['red', 'Fallo'],
  returned:         ['red', 'Devuelto'],
}

export function CriticalOrders({ data }) {
  const criticalIds = useMemo(() => {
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
      .map(o => o.order_id)
  }, [data])

  const ordersById = useMemo(() => {
    if (!data) return {}
    return Object.fromEntries(data.orders.map(o => [o.order_id, o]))
  }, [data])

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
            className="font-mono text-[10px] text-muted border border-white/[0.07] rounded px-2 py-0.5 hover:text-[#e8e8e8] hover:border-muted transition-colors disabled:opacity-40"
          >↻</button>
        </>}
      />
      <div className="grid text-[10px] uppercase tracking-wider text-faint font-semibold px-3 py-1.5 border-b border-white/[0.07] bg-white/[0.02]"
        style={{ gridTemplateColumns: '110px 1fr 90px 120px 72px' }}>
        <span>Pedido</span><span>SKU · Seg.</span><span>Entrega</span><span>Estado envío</span><span>Riesgo</span>
      </div>
      <div className="overflow-y-auto max-h-[300px]">
        {criticalIds.map(id => {
          const order = ordersById[id]
          const res = results[id]
          return <OrderRow key={id} id={id} order={order} result={res} loading={loading && !res} />
        })}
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
    <div className="grid items-center gap-2 px-3 py-2.5 border-b border-white/[0.04] hover:bg-s2 transition-colors"
      style={{ gridTemplateColumns: '110px 1fr 90px 120px 72px' }}>
      <MonoText className="text-[0.6875rem]">{id}</MonoText>
      <div>
        <MonoText className="text-[0.6875rem]">{order?.sku || '—'}</MonoText>
        <div className="mt-0.5"><Badge color={segColor}>{segLabel}</Badge></div>
      </div>
      <MonoText className="text-[0.6875rem]">
        {loading ? <Skeleton w="w-14" /> : deliveryDate}
      </MonoText>
      <div>
        {loading ? <Skeleton w="w-20" /> : <Badge color={statusColor}>{statusLabel}</Badge>}
        {result?.data?.requires_manual_review && <Badge color="red" className="ml-1 text-[9px]">REVISAR</Badge>}
        {result?.error && <span className="text-danger text-[0.6875rem]">{result.error}</span>}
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/CriticalOrders.jsx
git commit -m "feat: add CriticalOrders with Supabase API"
```

---

### Task 8: SupportTickets

**Files:**
- Create: `dashboard/src/components/SupportTickets.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/SupportTickets.jsx`:

```jsx
import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, Dot, MonoText } from './ui'

const URG_COLOR = { urgent: 'red', high: 'orange', medium: 'blue', low: 'gray' }
const URG_BAR = { urgent: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#333' }
const CH_ICON = { instagram_dm: '📸', email: '✉', chat: '💬' }
const URG_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 }

export function SupportTickets({ data }) {
  const tickets = useMemo(() => {
    if (!data) return []
    return [...data.tickets].sort((a, b) =>
      (URG_ORDER[a.support_ticket_urgency] ?? 9) - (URG_ORDER[b.support_ticket_urgency] ?? 9)
    )
  }, [data])

  const urgent = tickets.filter(t => t.support_ticket_urgency === 'urgent').length
  const high = tickets.filter(t => t.support_ticket_urgency === 'high').length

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
          <div key={t.ticket_id} className="flex items-start gap-2.5 px-3 py-2.5 border-b border-white/[0.04] hover:bg-s2 transition-colors cursor-default">
            <div className="w-0.5 rounded-full self-stretch flex-shrink-0 mt-0.5" style={{ background: URG_BAR[t.support_ticket_urgency] || '#333' }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <MonoText className="text-[0.6875rem]">{t.ticket_id}</MonoText>
                <MonoText className="text-[0.6875rem] text-muted">{t.order_id}</MonoText>
                <span className="text-[10px] text-muted">{CH_ICON[t.channel] || '?'} {t.channel}</span>
              </div>
              <div className="text-[0.6875rem] text-muted truncate">{t.support_ticket_message}</div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <Badge color={URG_COLOR[t.support_ticket_urgency] || 'gray'}>{t.support_ticket_urgency}</Badge>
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/SupportTickets.jsx
git commit -m "feat: add SupportTickets sorted by urgency"
```

---

### Task 9: Inventory

**Files:**
- Create: `dashboard/src/components/Inventory.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/Inventory.jsx`:

```jsx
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
  const low = items.filter(i => Number(i.inventory_available_units) > 3 && Number(i.inventory_available_units) <= 10).length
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
          const avail = Number(item.inventory_available_units)
          const reserved = Number(item.inventory_reserved_units)
          const incoming = Number(item.inventory_incoming_units)
          const rate = Number(item.sell_through_rate_last_hour)
          const pct = Math.min(100, (avail / maxStock) * 100)
          const color = avail <= 3 ? '#ef4444' : avail <= 10 ? '#f59e0b' : '#22c55e'
          const textColor = avail <= 3 ? 'text-danger' : avail <= 10 ? 'text-warn' : 'text-success'

          return (
            <div key={item.sku} className="grid items-center gap-2 px-3 py-2 border-b border-white/[0.04] hover:bg-s2 transition-colors"
              style={{ gridTemplateColumns: '130px 1fr 52px 1fr' }}>
              <div>
                <MonoText className="text-[0.6875rem]">{item.sku}</MonoText>
                <div className="text-[10px] text-muted mt-0.5 truncate">{item.product_name}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-14 h-1 bg-faint rounded-full overflow-hidden flex-shrink-0">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                </div>
                <MonoText className={`text-[0.6875rem] min-w-[18px] ${textColor}`}>{avail}</MonoText>
                <span className="text-[10px] text-faint">/{reserved}res</span>
              </div>
              <MonoText className="text-[10px] text-muted">{rate}/h</MonoText>
              <div>
                {incoming > 0 && item.inventory_incoming_eta && (
                  <span className="text-info text-[9px] font-mono">+{incoming}u · {new Date(item.inventory_incoming_eta).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Inventory.jsx
git commit -m "feat: add Inventory with stock bars"
```

---

### Task 10: Campaigns y PaymentReview

**Files:**
- Create: `dashboard/src/components/Campaigns.jsx`
- Create: `dashboard/src/components/PaymentReview.jsx`

- [ ] **Step 1: Crear Campaigns.jsx**

Crear `dashboard/src/components/Campaigns.jsx`:

```jsx
import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, MonoText } from './ui'

const INT_COLOR = { very_high: 'red', high: 'orange', medium: 'gray', low: 'gray' }

export function Campaigns({ data }) {
  const campaigns = useMemo(() => {
    if (!data) return []
    const { campaigns, inventory } = data
    const stockMap = Object.fromEntries(inventory.map(i => [i.sku, Number(i.inventory_available_units)]))
    return campaigns
      .filter(c => c.status === 'active')
      .map(c => ({
        ...c,
        avail: stockMap[c.target_sku] ?? '—',
        rec: stockMap[c.target_sku] <= 3 ? 'PAUSAR' : stockMap[c.target_sku] <= 10 ? 'REDUCIR' : 'OK',
      }))
      .sort((a, b) => (a.rec === 'PAUSAR' ? -1 : b.rec === 'PAUSAR' ? 1 : 0))
  }, [data])

  const toPause = campaigns.filter(c => c.rec === 'PAUSAR').length

  return (
    <Panel>
      <PanelHeader
        left={<div className="text-[0.8125rem] font-semibold">Campañas activas</div>}
        right={toPause > 0 && <Badge color="red">{toPause} pausar</Badge>}
      />
      <table className="w-full text-[0.75rem] border-collapse">
        <thead>
          <tr>
            {['ID · Canal', 'SKU', 'Stock', 'Conversión', 'Acción'].map(h => (
              <th key={h} className="text-left px-3 py-2 text-[10px] uppercase tracking-wider text-faint border-b border-white/[0.07] font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {campaigns.map(c => {
            const recColor = c.rec === 'PAUSAR' ? 'red' : c.rec === 'REDUCIR' ? 'orange' : 'green'
            const stockColor = c.avail <= 3 ? 'text-danger font-bold' : c.avail <= 10 ? 'text-warn' : 'text-success'
            return (
              <tr key={c.campaign_id} className="hover:bg-s2 transition-colors border-b border-white/[0.04] last:border-0">
                <td className="px-3 py-2">
                  <MonoText className="text-[0.6875rem]">{c.campaign_id}</MonoText>
                  {' '}<Badge color="gray">{c.campaign_source}</Badge>
                </td>
                <td className="px-3 py-2"><MonoText className="text-[0.6875rem]">{c.target_sku}</MonoText></td>
                <td className={`px-3 py-2 font-mono text-[0.6875rem] ${stockColor}`}>{c.avail}u</td>
                <td className="px-3 py-2"><MonoText className="text-[0.6875rem]">{(Number(c.conversion_rate) * 100).toFixed(1)}%</MonoText></td>
                <td className="px-3 py-2"><Badge color={recColor}>{c.rec}</Badge></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Panel>
  )
}
```

- [ ] **Step 2: Crear PaymentReview.jsx**

Crear `dashboard/src/components/PaymentReview.jsx`:

```jsx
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
              <th key={h} className="text-left px-3 py-2 text-[10px] uppercase tracking-wider text-faint border-b border-white/[0.07] font-semibold">{h}</th>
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Campaigns.jsx src/components/PaymentReview.jsx
git commit -m "feat: add Campaigns and PaymentReview panels"
```

---

### Task 11: AgentPanel

**Files:**
- Create: `dashboard/src/components/AgentPanel.jsx`

- [ ] **Step 1: Crear componente**

Crear `dashboard/src/components/AgentPanel.jsx`:

```jsx
import { Dot, Badge, MonoText } from './ui'

const CH_ICON = { instagram_dm: '📸', email: '✉', chat: '💬', research: '🔍', report: '📊', trend: '📈' }

export function AgentPanel({ config }) {
  const { name, badge, dotColor, badgeColor, metrics, steps, currentTask, queue, log } = config
  return (
    <div className="bg-s1 border border-white/[0.07] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-white/[0.07]">
        <div className="flex items-center gap-2 font-semibold text-[0.875rem]">
          <Dot color={dotColor} pulse />
          {name}
          <Badge color={badgeColor} className="ml-1">{badge}</Badge>
        </div>
        <div className="flex items-center gap-4 mt-2">
          {metrics.map(m => (
            <div key={m.label} className="font-mono text-[10px] text-muted">
              <strong className="text-[#e8e8e8]">{m.value}</strong> {m.label}
            </div>
          ))}
        </div>
      </div>

      {/* Workflow steps */}
      <div className="px-4 py-3 border-b border-white/[0.07]">
        <div className="text-[10px] uppercase tracking-widest text-faint font-semibold mb-2">
          Flujo actual — {currentTask}
        </div>
        <div className="flex items-center">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center flex-1 relative">
              {i < steps.length - 1 && (
                <div className={`absolute top-2 left-1/2 w-full h-0.5 ${step.status === 'done' ? 'bg-success' : 'bg-faint'}`} />
              )}
              <div className={`w-4 h-4 rounded-full z-10 flex items-center justify-center text-[9px] font-bold
                ${step.status === 'done' ? 'bg-success text-black' :
                  step.status === 'active' ? 'bg-warn text-black pulse' :
                  'bg-faint text-muted'}`}>
                {step.status === 'done' ? '✓' : step.status === 'active' ? '▶' : '○'}
              </div>
              <div className="text-[9px] text-muted mt-1 text-center max-w-[60px] leading-tight">{step.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Queue */}
      <div className="flex flex-col">
        {queue.map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.04] last:border-0 hover:bg-s2 transition-colors">
            <div className={`w-0.5 h-full rounded-full flex-shrink-0 self-stretch
              ${item.urgency === 'urgent' ? 'bg-danger' : item.urgency === 'high' ? 'bg-warn' : 'bg-info'}`} />
            <MonoText className="text-[0.6875rem] min-w-[72px]">{item.id}</MonoText>
            <div className="flex-1 text-[0.6875rem] text-muted truncate">{item.desc}</div>
            <span className="text-[10px] text-muted flex-shrink-0">{CH_ICON[item.channel] || ''}</span>
            <QueueBadge status={item.status} />
          </div>
        ))}
      </div>

      {/* Log */}
      <div className="px-4 py-3 border-t border-white/[0.07] bg-black/30">
        <div className="text-[10px] uppercase tracking-widest text-faint font-semibold mb-1.5">Log de actividad</div>
        {log.map((line, i) => (
          <div key={i} className="font-mono text-[10px] text-muted py-px">
            <span className="text-faint">{line.ts}</span>{' '}
            <span className={line.type === 'ok' ? 'text-success' : line.type === 'warn' ? 'text-warn' : 'text-info'}>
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
    done:      ['green', 'Resuelto'],
    escalated: ['orange', 'Escalado'],
    pending:   ['gray', 'En cola'],
    hold:      ['orange', 'En espera'],
  }
  const [color, label] = map[status] || ['gray', status]
  return <Badge color={color} className="text-[9px]">{label}</Badge>
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/AgentPanel.jsx
git commit -m "feat: add reusable AgentPanel component"
```

---

### Task 12: App.jsx principal

**Files:**
- Create: `dashboard/src/App.jsx`
- Create: `dashboard/src/agentsConfig.js`

- [ ] **Step 1: Crear agentsConfig.js con datos de los agentes**

Crear `dashboard/src/agentsConfig.js`:

```js
export const AGENT1_CONFIG = {
  name: 'Agente Atención al Cliente + Devoluciones',
  badge: 'n8n · activo',
  dotColor: 'purple',
  badgeColor: 'purple',
  metrics: [
    { value: 18, label: 'tickets asignados' },
    { value: 11, label: 'resueltos hoy' },
    { value: 7,  label: 'en cola' },
    { value: '€487', label: 'devoluciones gestionadas' },
  ],
  currentTask: 'TCK-5516 (urgent · VIP CUS-2004)',
  steps: [
    { label: 'Detectar ticket', status: 'done' },
    { label: 'Lookup cliente', status: 'done' },
    { label: 'Score prioridad', status: 'done' },
    { label: 'Generar resp.', status: 'done' },
    { label: 'Enviar DM IG', status: 'active' },
    { label: 'Cerrar ticket', status: 'pending' },
  ],
  queue: [
    { id: 'TCK-5516', desc: 'Regalo VIP · confirmación entrega ORD-10567', channel: 'instagram_dm', urgency: 'urgent', status: 'active' },
    { id: 'TCK-5510', desc: 'Stock agotado · TEE-WHT-S · CUS-2049',        channel: 'instagram_dm', urgency: 'urgent', status: 'done' },
    { id: 'TCK-5518', desc: 'Sin movimiento envío · ORD-10578',             channel: 'chat',         urgency: 'urgent', status: 'done' },
    { id: 'TCK-5513', desc: 'Cambio dirección · ORD-10552',                 channel: 'email',        urgency: 'high',   status: 'escalated' },
    { id: 'RET-007',  desc: 'TEE-RED-L · ORD-10413 · Sevilla → Madrid',    channel: 'email',        urgency: 'high',   status: 'active' },
    { id: 'RET-003',  desc: 'JORTS-BLU-M · esperando confirmación cliente', channel: 'chat',         urgency: 'high',   status: 'hold' },
    { id: 'TCK-5515', desc: 'Entrega antes viernes · ORD-10556',            channel: 'chat',         urgency: 'high',   status: 'pending' },
  ],
  log: [
    { ts: '19:47:02', type: 'ok',   msg: 'TCK-5510 → DM Instagram enviado a CUS-2049 · respuesta en 43s' },
    { ts: '19:46:31', type: 'ok',   msg: 'TCK-5518 → Chat respondido a CUS-2095 · urgencia alta resuelta' },
    { ts: '19:45:55', type: 'ok',   msg: 'RET-006 → ORD-10008 ruteado a almacén Madrid · etiqueta generada' },
    { ts: '19:45:12', type: 'warn', msg: 'TCK-5513 → Escalado a ops · cambio dirección ORD-10552 requiere manual' },
    { ts: '19:44:38', type: 'info', msg: 'TCK-5516 → Procesando · VIP score 9.4/10 · canal Instagram DM' },
  ],
}

export const AGENT2_CONFIG = {
  name: 'Agente Research de Mercado + Tendencias Drop',
  badge: 'n8n · activo',
  dotColor: 'blue',
  badgeColor: 'blue',
  metrics: [
    { value: 24, label: 'tendencias analizadas' },
    { value: 6,  label: 'reportes generados' },
    { value: 12, label: 'SKUs monitorizados' },
    { value: '🔴 ALTA', label: 'señal mercado' },
  ],
  currentTask: 'Análisis competencia ZIP-BLK-M · Madrid · TikTok',
  steps: [
    { label: 'Scrape datos', status: 'done' },
    { label: 'Analizar trends', status: 'done' },
    { label: 'Comparar stock', status: 'done' },
    { label: 'Generar informe', status: 'active' },
    { label: 'Alertar equipo', status: 'pending' },
    { label: 'Actualizar BD', status: 'pending' },
  ],
  queue: [
    { id: 'RSH-014', desc: 'Análisis TikTok HOODIE-BLK-M · pico demanda Madrid',   channel: 'research', urgency: 'urgent', status: 'active' },
    { id: 'RSH-013', desc: 'Competencia ZIP-BLK-M · 3 competidores sin stock',      channel: 'report',   urgency: 'urgent', status: 'done' },
    { id: 'RSH-012', desc: 'Tendencia TEE-WHT-S · Barcelona · viral Instagram',     channel: 'trend',    urgency: 'high',   status: 'done' },
    { id: 'RSH-011', desc: 'Forecast demanda cap. lanzamiento próximas 6h',         channel: 'report',   urgency: 'high',   status: 'done' },
    { id: 'RSH-010', desc: 'Monitor precios competencia HOODIE-CRM-M',              channel: 'research', urgency: 'high',   status: 'pending' },
    { id: 'RSH-009', desc: 'Análisis sentimiento redes sociales post-drop',         channel: 'trend',    urgency: 'high',   status: 'pending' },
    { id: 'RSH-008', desc: 'Informe semanal tendencias streetwear España 2026',     channel: 'report',   urgency: 'high',   status: 'pending' },
  ],
  log: [
    { ts: '19:47:10', type: 'ok',   msg: 'RSH-013 → Informe completado: ZIP-BLK-M sin stock en 3 competidores clave' },
    { ts: '19:46:44', type: 'warn', msg: 'RSH-014 → Señal alta: HOODIE-BLK-M +380% búsquedas TikTok última hora' },
    { ts: '19:46:01', type: 'ok',   msg: 'RSH-012 → TEE-WHT-S trending Barcelona · recomendación: mantener campaña' },
    { ts: '19:45:20', type: 'info', msg: 'RSH-011 → Forecast: demanda pico estimada en 2h · stock crítico en 45min' },
    { ts: '19:44:55', type: 'ok',   msg: 'RSH-010 → Precio medio competencia ZIP-BLK-M: €84.5 (+5.6% vs Scuffers)' },
  ],
}
```

- [ ] **Step 2: Crear App.jsx**

Crear `dashboard/src/App.jsx`:

```jsx
import { useCsvData } from './hooks/useCsvData'
import { TopBar } from './components/TopBar'
import { KpiRow } from './components/KpiRow'
import { CriticalOrders } from './components/CriticalOrders'
import { SupportTickets } from './components/SupportTickets'
import { Inventory } from './components/Inventory'
import { Campaigns } from './components/Campaigns'
import { PaymentReview } from './components/PaymentReview'
import { AgentPanel } from './components/AgentPanel'
import { AGENT1_CONFIG, AGENT2_CONFIG } from './agentsConfig'

export default function App() {
  const { data, loading } = useCsvData()

  return (
    <div className="max-w-[1400px] mx-auto px-5 py-6 pb-12">
      <TopBar />
      <KpiRow data={loading ? null : data} />

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex flex-col gap-4">
          <CriticalOrders data={loading ? null : data} />
          <SupportTickets data={loading ? null : data} />
        </div>
        <div className="flex flex-col gap-4">
          <Inventory data={loading ? null : data} />
          <Campaigns data={loading ? null : data} />
          <PaymentReview data={loading ? null : data} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AgentPanel config={AGENT1_CONFIG} />
        <AgentPanel config={AGENT2_CONFIG} />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Actualizar main.jsx**

Reemplazar `dashboard/src/main.jsx`:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
```

- [ ] **Step 4: Commit**

```bash
git add src/App.jsx src/agentsConfig.js src/main.jsx
git commit -m "feat: wire up App.jsx with all components and agents config"
```

---

### Task 13: Arrancar y verificar en local

- [ ] **Step 1: Arrancar dev server**

```bash
npm run dev
```

Verificar que abre en `http://localhost:5173` sin errores en consola.

- [ ] **Step 2: Verificar funcionalidad**
  - KPIs calculados con datos reales de los CSVs
  - Pedidos críticos cargando desde API de Supabase (con skeleton mientras carga)
  - Tickets ordenados por urgencia
  - Inventario ordenado de menor a mayor stock
  - Campañas con recomendación PAUSAR/REDUCIR/OK según stock real
  - Payment review con pedidos reales del CSV
  - Ambos agentes visibles con flujo y log

- [ ] **Step 3: Commit final**

```bash
git add -A
git commit -m "feat: complete Scuffers React dashboard — ready for drop"
```
