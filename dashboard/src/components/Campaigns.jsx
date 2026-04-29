import { useMemo } from 'react'
import { Panel, PanelHeader, Badge, MonoText } from './ui'

export function Campaigns({ data }) {
  const campaigns = useMemo(() => {
    if (!data) return []
    const { campaigns, inventory } = data
    const stockMap = Object.fromEntries(
      inventory.map(i => [i.sku, Number(i.inventory_available_units)])
    )
    return campaigns
      .filter(c => c.status === 'active')
      .map(c => {
        const avail = stockMap[c.target_sku] ?? null
        const rec   = avail === null ? 'OK' : avail <= 3 ? 'PAUSAR' : avail <= 10 ? 'REDUCIR' : 'OK'
        return { ...c, avail, rec }
      })
      .sort((a, b) => {
        const ord = { PAUSAR: 0, REDUCIR: 1, OK: 2 }
        return (ord[a.rec] ?? 9) - (ord[b.rec] ?? 9)
      })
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
              <th key={h} className="text-left px-3 py-2 text-[10px] uppercase tracking-wider text-faint border-b border-white/[0.07] font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {campaigns.map(c => {
            const recColor   = c.rec === 'PAUSAR' ? 'red' : c.rec === 'REDUCIR' ? 'orange' : 'green'
            const stockColor = c.avail <= 3 ? 'text-danger font-bold' : c.avail <= 10 ? 'text-warn' : 'text-success'
            return (
              <tr key={c.campaign_id} className="hover:bg-s2 transition-colors border-b border-white/[0.04] last:border-0">
                <td className="px-3 py-2">
                  <MonoText className="text-[0.6875rem]">{c.campaign_id}</MonoText>
                  {' '}<Badge color="gray">{c.campaign_source}</Badge>
                </td>
                <td className="px-3 py-2">
                  <MonoText className="text-[0.6875rem]">{c.target_sku}</MonoText>
                </td>
                <td className={`px-3 py-2 font-mono text-[0.6875rem] ${stockColor}`}>
                  {c.avail ?? '—'}u
                </td>
                <td className="px-3 py-2">
                  <MonoText className="text-[0.6875rem]">
                    {(Number(c.conversion_rate) * 100).toFixed(1)}%
                  </MonoText>
                </td>
                <td className="px-3 py-2">
                  <Badge color={recColor}>{c.rec}</Badge>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Panel>
  )
}
