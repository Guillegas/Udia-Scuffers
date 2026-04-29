# Udia x Scuffers Hackathon

> Solución desarrollada en ~2 horas · Abril 2026

---

## Contexto

**UDIA** organizó un hackathon de selección en colaboración con **Scuffers**, una marca emergente de streetwear española. Los candidatos seleccionados compiten construyendo soluciones reales a problemas reales del negocio. El ganador se incorpora al equipo de Scuffers.

El reto se lanzó en directo con un cambio de última hora — a mitad del hackathon se habilitó una **Shipping Status API** en producción real y los candidatos tuvieron que adaptarse en caliente e integrarla en su solución.

---

## El problema

Scuffers está lanzando una colección cápsula con unidades limitadas. Durante las primeras horas del drop ocurre todo a la vez:

- Volumen elevado de pedidos con riesgo de rotura de stock
- Presión logística y posibles incidencias de envío
- Tickets de soporte urgentes que se acumulan
- Campañas publicitarias generando demanda sobre productos casi agotados
- Clientes VIP que no pueden tener mala experiencia

El equipo de operaciones **no puede revisar todo manualmente**. Necesita saber qué está pasando, qué riesgos son críticos y qué acción ejecutar primero — y necesita que muchas de esas acciones se ejecuten solas.

---

## La solución

Un sistema de dos capas diseñado para operar bajo presión: un dashboard que da visibilidad total al equipo, y dos agentes de IA que trabajan solos mientras el equipo se centra en lo que realmente importa.

---

## Agentes de IA — El núcleo de la solución

El dashboard ayuda a entender qué está pasando. **Los agentes son los que realmente quitan trabajo.**

Durante un drop, el equipo de Scuffers está desbordado: llegan pedidos, se abren tickets, entran devoluciones, las campañas siguen corriendo. Sin automatización, cada una de esas situaciones requiere que alguien lo revise, lo decida y lo gestione manualmente. Con los agentes, la mayor parte ocurre sola.

### GUARDIAN v2 — Returns Agent + Shipping API

GUARDIAN gestiona de forma completamente autónoma todas las solicitudes de devolución. Cuando entra una devolución, el agente:

1. Valida y normaliza el payload
2. Consulta el inventario real del SKU
3. Analiza el historial del cliente (segmento, CLV, tasa de devoluciones, riesgo de fraude)
4. Consulta la Shipping Status API en tiempo real para saber dónde está el paquete
5. Toma una decisión con IA (GPT-4o-mini) entre 10 posibles acciones: `RESTOCK_IMMEDIATELY`, `IMMEDIATE_REFUND`, `FRAUD_REVIEW`, `HOLD_UNTIL_DELIVERY`, `OUTLET_LIQUIDATION`, `SUPPLIER_RETURN`, `DESTROY`...
6. Envía confirmación al cliente en español
7. Alerta al equipo de operaciones si es necesario
8. Registra todo en un Google Sheet de log

La integración con la Shipping API es clave: si el paquete está `lost` → reembolso inmediato sin esperar devolución física. Si está `in_transit` → bloquea el proceso hasta que se entregue. Si hay una `exception` → alerta a operaciones y paraliza la decisión.

Además, cada viernes a las 9h genera y envía automáticamente un informe semanal de devoluciones con tendencias, casos de fraude y recomendaciones accionables.

**Sin GUARDIAN, cada devolución es una tarea manual. Con GUARDIAN, el equipo solo ve las que realmente necesitan intervención humana.**

---

### SCOUT v2 — Trend Intelligence

SCOUT monitoriza de forma continua las señales de mercado y demanda para que el equipo siempre tenga contexto antes de tomar decisiones sobre el drop.

Analiza tendencias por SKU y ciudad, detecta picos de búsqueda (como un +380% en TikTok para HOODIE-BLK-M), compara precios con la competencia, y genera reportes de inteligencia comercial. Si un SKU está viralizándose mientras el stock cae, SCOUT lo detecta y alerta antes de que se convierta en un problema.

**Sin SCOUT, el equipo reacciona. Con SCOUT, el equipo anticipa.**

---

## Dashboard — Visibilidad total en una pantalla

El dashboard no toma decisiones por sí solo, pero da al equipo la visión completa del drop en tiempo real para que las decisiones que sí requieren intervención humana se tomen rápido y con toda la información disponible.

**Lo que muestra:**
- **5 KPIs en vivo** calculados desde los datos reales: pedidos totales, SKUs en stock crítico, tickets urgentes, campañas activas, clientes VIP
- **Pedidos críticos** con estado de envío en tiempo real desde la Supabase Shipping API (polling cada 60s), riesgo de retraso y flag de revisión manual
- **Tickets de soporte** ordenados por urgencia con indicador de sentimiento del cliente
- **Inventario** ordenado de menor a mayor stock, con barras visuales y ETAs de reposición
- **Campañas activas** con recomendación automática PAUSAR / REDUCIR / OK según el stock real del SKU
- **Pedidos bloqueados** en payment_review
- **Estado de los agentes** — qué están procesando, cuántos casos han resuelto, log de actividad en vivo

---

## Stack técnico

| Capa | Tecnología |
|---|---|
| Dashboard UI | React 18 + Vite 5 + Tailwind CSS v3 |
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
│   ├── GUARDIAN_v2_Returns_Agent.json      # Agente devoluciones (importar en n8n)
│   └── SCOUT_v2_Trend_Intelligence.json    # Agente research (importar en n8n)
├── candidate_csvs/         # Datos originales del hackathon
└── docs/                   # Diseño técnico y plan de implementación
```

---

## Cómo ejecutar el dashboard

```bash
cd dashboard
npm install
npm run dev
# → http://localhost:5173
```

Los agentes se importan directamente en n8n desde la carpeta `/agents/`.

---

## Decisiones tomadas bajo presión

- **Sin backend propio** — los CSVs se parsean en el cliente con PapaParse. Suficiente para la demo, sin complejidad de setup.
- **Polling cada 60s** en lugar de WebSocket — granularidad suficiente para el ritmo de un drop.
- **GPT-4o-mini en GUARDIAN** — equilibrio óptimo entre coste, velocidad y calidad de decisión para el volumen de un drop.
- **Estado de agentes en el dashboard** — simulado, ya que los agentes n8n son sistemas externos. En producción se conectarían vía webhook al dashboard.

---

*Guillermo Andújar · Hackathon Scuffers × UDIA × ESIC · Abril 2026*
