# Scuffers AI Ops — Control Tower

> **Hackathon Scuffers × UDIA × ESIC 2026** — Solución desarrollada en ~2 horas

---

## Contexto

**UDIA** organizó un hackathon de selección en colaboración con **Scuffers**, una marca emergente de streetwear española. El proceso funciona así: los candidatos seleccionados compiten construyendo soluciones reales a problemas reales del negocio. El ganador consigue incorporarse al equipo de Scuffers.

El reto se lanzó en directo con un cambio de última hora — a mitad del hackathon se habilitó una **Shipping Status API** en producción real y los candidatos tuvieron que adaptarse en caliente e integrarla en su solución.

---

## El problema

Scuffers está haciendo el lanzamiento de una colección cápsula con unidades limitadas. Durante las primeras horas del drop se esperan:

- Volumen elevado de pedidos con riesgo de rotura de stock
- Presión logística y posibles incidencias de envío
- Aumento de tickets de soporte urgentes
- Campañas publicitarias generando demanda sobre productos casi agotados
- Clientes VIP que no pueden tener mala experiencia

El equipo de operaciones **no puede revisar todo manualmente**. Necesita saber qué está pasando, qué riesgos son críticos y qué acción ejecutar primero.

---

## La solución

Un **sistema de dos capas**:

### 1. Ops Control Tower — Dashboard en tiempo real

Dashboard React operativo que agrega y prioriza toda la información del drop en una sola pantalla, consumiendo datos de los CSVs del negocio y la API de envíos en tiempo real.

**Lo que muestra:**
- **5 KPIs en vivo** calculados desde los datos reales: pedidos totales, SKUs en stock crítico, tickets urgentes, campañas activas, clientes VIP
- **Pedidos críticos** con estado de envío en tiempo real desde la Supabase Shipping API (polling cada 60s), riesgo de retraso y flag de revisión manual
- **Tickets de soporte** ordenados por urgencia con indicador de sentimiento del cliente
- **Inventario** ordenado de menor a mayor stock, con barras visuales, alertas críticas y ETAs de reposición
- **Campañas activas** con recomendación automática PAUSAR / REDUCIR / OK basada en el stock real del SKU objetivo
- **Pedidos en payment_review** bloqueados que necesitan atención
- **Estado de los 2 agentes n8n** trabajando en paralelo durante el drop

### 2. Agentes n8n — Automatización con IA

Dos agentes de IA corriendo en n8n que operan de forma autónoma durante el lanzamiento:

#### GUARDIAN v2 — Returns Agent + Shipping API
Gestiona y rutea automáticamente todas las solicitudes de devolución. Enriquece cada caso con datos de inventario, historial del cliente y estado de envío en vivo antes de tomar una decisión con IA (GPT-4o-mini). Genera 10 tipos de decisiones distintas (RESTOCK_IMMEDIATELY, FRAUD_REVIEW, IMMEDIATE_REFUND, HOLD_UNTIL_DELIVERY...) y envía confirmaciones al cliente y alertas al equipo de operaciones. Genera un informe semanal automático cada viernes.

#### SCOUT v2 — Trend Intelligence
Monitoriza tendencias de mercado y señales de demanda para preparar y optimizar el drop. Analiza competencia, detecta picos de búsqueda por SKU y ciudad, y genera reportes de inteligencia comercial para el equipo.

---

## Stack técnico

| Capa | Tecnología |
|---|---|
| Dashboard UI | React 18 + Vite 5 |
| Estilos | Tailwind CSS v3 |
| Parsing de datos | PapaParse |
| Shipping API | Supabase Edge Functions |
| Agentes IA | n8n + GPT-4o-mini (OpenAI) |
| Datos | 6 CSVs del negocio (180 pedidos, 12 SKUs, 18 tickets, 5 campañas) |

---

## Estructura del proyecto

```
├── dashboard/              # App React (Vite + Tailwind)
│   ├── public/data/        # CSVs del negocio
│   └── src/
│       ├── components/     # TopBar, KpiRow, CriticalOrders, Inventory...
│       ├── hooks/          # useCsvData, useShipping (polling API)
│       └── agentsConfig.js # Estado y cola de los agentes n8n
├── agents/
│   ├── GUARDIAN_v2_Returns_Agent.json      # Agente devoluciones n8n
│   └── SCOUT_v2_Trend_Intelligence.json    # Agente research n8n
├── candidate_csvs/         # Datos originales del hackathon
└── docs/
    └── superpowers/
        ├── specs/          # Diseño técnico
        └── plans/          # Plan de implementación
```

---

## Cómo ejecutar

```bash
cd dashboard
npm install
npm run dev
# → http://localhost:5173
```

Los agentes n8n se importan desde la carpeta `/agents/` directamente en una instancia n8n.

---

## Cómo responde a la API de envíos

La API de Supabase se integra en dos niveles:

**Dashboard:** `useShipping.js` hace polling cada 60s a la Shipping Status API para los pedidos críticos (los que tienen SKU con stock ≤10u y están en estado activo). Muestra en tiempo real el estado, riesgo de retraso, fecha estimada y flag de revisión manual con skeleton loading mientras carga.

**GUARDIAN:** Cada vez que entra una solicitud de devolución, el agente consulta el estado de envío del pedido antes de tomar su decisión. Si el paquete está `lost` → reembolso inmediato sin esperar devolución física. Si está `in_transit` → bloquea el proceso hasta que se entregue. Si hay una `exception` → alerta a operaciones. El shipping status es uno de los factores determinantes de la decisión final.

---

## Decisiones tomadas bajo presión

- **Sin backend propio** — los CSVs se parsean en el cliente con PapaParse. Suficiente para la demo, elimina complejidad de setup.
- **Polling en lugar de WebSocket** — 60s es suficiente granularidad para el ritmo de un drop; WebSocket añade complejidad sin valor real aquí.
- **Datos de agentes hardcodeados en el dashboard** — los agentes n8n son sistemas externos; el dashboard muestra su estado simulado. En producción se conectarían vía webhook.
- **GPT-4o-mini en GUARDIAN** — equilibrio óptimo entre coste, velocidad y calidad de decisión para el volumen esperado durante un drop.

---

*Guillermo Andújar · Hackathon Scuffers × UDIA × ESIC · Abril 2026*
