# Scuffers Ops Control Tower — React Dashboard Design

**Date:** 2026-04-29  
**Context:** Hackathon Udia x Scuffers — dashboard para drop masivo de ropa  
**Stack:** Vite + React + Tailwind CSS + PapaParse + Supabase API

---

## 1. Objetivo

Reemplazar el `control-tower.html` monolítico por una app React profesional y mantenible. El dashboard es una herramienta operativa de tiempo real para el equipo de Scuffers durante un drop masivo: muestra el estado de pedidos, stock, tickets, campañas y los 2 agentes n8n trabajando en paralelo.

---

## 2. Tecnologías

| Herramienta | Uso |
|---|---|
| Vite | Build tool y dev server |
| React 18 | UI components |
| Tailwind CSS v3 | Estilos utility-first |
| PapaParse | Parseo de CSVs desde `/public/data/` |
| Fetch API | Llamadas a Supabase shipping API |

---

## 3. Estructura de archivos

```
scuffers-dashboard/
├── public/
│   └── data/
│       ├── orders.csv
│       ├── order_items.csv
│       ├── customers.csv
│       ├── inventory.csv
│       ├── support_tickets.csv
│       └── campaigns.csv
├── src/
│   ├── hooks/
│   │   ├── useCsvData.js       ← carga y parsea todos los CSVs con PapaParse
│   │   └── useShipping.js      ← llama a Supabase API, polling cada 60s
│   ├── components/
│   │   ├── TopBar.jsx          ← logo, timestamp, pills de estado
│   │   ├── KpiRow.jsx          ← 5 KPI cards calculados desde datos
│   │   ├── CriticalOrders.jsx  ← pedidos críticos + estado envío Supabase
│   │   ├── SupportTickets.jsx  ← lista de tickets ordenada por urgencia
│   │   ├── Inventory.jsx       ← stock con barras visuales y alertas
│   │   ├── Campaigns.jsx       ← tabla de campañas activas con recomendaciones
│   │   ├── PaymentReview.jsx   ← pedidos bloqueados en payment_review
│   │   └── AgentPanel.jsx      ← panel reutilizable para ambos agentes n8n
│   ├── App.jsx                 ← layout principal, orquesta datos
│   └── main.jsx
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## 4. Fuentes de datos

### CSVs (estáticos, cargados al montar la app)
- `orders.csv` → pedidos, estado, ciudad, canal, segmento de cliente
- `order_items.csv` → SKU por pedido
- `customers.csv` → CLV, VIP, devoluciones, segmento
- `inventory.csv` → stock disponible, reservado, incoming, tasa de venta
- `support_tickets.csv` → urgencia, canal, mensaje, sentimiento
- `campaigns.csv` → intensidad, presupuesto, tasa de conversión

### API Supabase (polling 60s)
- Endpoint: `https://lkuutmnykcnbfmbpopcu.functions.supabase.co/api/shipping-status/:orderId`
- Header: `X-Candidate-Id: SCF-2026-7353`
- Usado para: estado de envío en tiempo real de los pedidos críticos

---

## 5. KPIs calculados

Todos derivados de los CSVs al parsearlos:

| KPI | Fuente | Cálculo |
|---|---|---|
| Pedidos totales | orders.csv | COUNT(orders) |
| En riesgo de stock | inventory.csv + orders | SKUs con avail ≤ 3 y campaña activa |
| Tickets urgentes | support_tickets.csv | COUNT donde urgency = urgent/high |
| Campañas activas | campaigns.csv | COUNT donde status = active |
| Clientes VIP | customers.csv | COUNT donde is_vip = true |

---

## 6. Layout

```
┌─────────────────────────────────────────────────────────┐
│  TopBar: Logo · Fecha/Hora · Pills (Drop activo, Agentes)│
├──────┬──────┬──────┬──────┬──────────────────────────────┤
│ KPI  │ KPI  │ KPI  │ KPI  │ KPI                          │
├────────────────────────┬────────────────────────────────┤
│ Pedidos críticos       │ Inventario — stock              │
│ (estado envío API)     │ (barras + alertas críticas)     │
├────────────────────────┼────────────────────────────────┤
│ Tickets de soporte     │ Campañas activas                │
│ (ordenados urgencia)   │ Payment Review (bloqueados)     │
├────────────────────────┴────────────────────────────────┤
│ Agent 1: Atención al Cliente + Devoluciones             │
│ Agent 2: Research de Mercado y Tendencias del Drop      │
└─────────────────────────────────────────────────────────┘
```

Breakpoints: columna única en mobile, 2 columnas en desktop (≥1024px).

---

## 7. Paneles de agentes (AgentPanel.jsx)

Componente reutilizable que recibe config por props. Cada panel muestra:

### Cabecera
- Nombre del agente + badge "n8n · activo"
- Dot pulsante de color
- Métricas: procesados hoy / resueltos / en cola / tasa de éxito

### Flujo de trabajo
- Pasos visuales lineales con estado: completado (verde) / activo (naranja pulsante) / pendiente (gris)
- Muestra la tarea actual en proceso

### Cola de tareas
- Últimas 7 tareas con: ID, descripción, canal, estado
- Estados: activo / resuelto / escalado / en espera / pendiente

### Log de actividad
- Últimas 5 líneas con timestamp, tipo ([OK]/[WAIT]/[INFO]) y descripción
- Fondo oscuro estilo terminal

### Agent 1 — Atención al Cliente + Devoluciones
- Métricas: tickets asignados, resueltos hoy, en cola, tasa de éxito, valor devoluciones gestionado (€)
- Cola: tickets de soporte + devoluciones mezclados por prioridad

### Agent 2 — Research de Mercado + Tendencias Drop
- Métricas: tendencias analizadas, reportes generados, SKUs monitorizados, última señal detectada
- Cola: tareas de research (análisis de competencia, trending productos, alertas de demanda)
- Log: señales de mercado detectadas, reportes completados

---

## 8. Diseño visual

- Tema oscuro: fondo `#0a0a0a`, paneles `#111`, bordes `rgba(255,255,255,0.07)`
- Fuentes: IBM Plex Mono (datos) + Inter (UI)
- Colores de acento: rojo `#ef4444`, naranja `#f59e0b`, verde `#22c55e`, azul `#3b82f6`, púrpura `#a855f7`, brand `#ff3c00`
- Implementados como variables CSS custom properties en Tailwind config
- Badges coloreados por estado/urgencia
- Animación `pulse` para dots de estado activo

---

## 9. Comportamiento

- Al montar: carga todos los CSVs en paralelo, muestra skeletons mientras cargan
- Al cargar CSVs: calcula KPIs, renderiza todos los paneles
- `useShipping`: polling cada 60s a Supabase para los pedidos críticos (los de mayor riesgo según inventory + orders)
- Botón de refresh manual en panel de pedidos críticos
- Timestamp de última actualización en footer de cada panel con API

---

## 10. Lo que NO incluye

- Autenticación
- Base de datos propia
- Edición de datos desde la UI
- Modo claro
- Tests
