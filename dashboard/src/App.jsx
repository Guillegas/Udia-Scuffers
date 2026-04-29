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
