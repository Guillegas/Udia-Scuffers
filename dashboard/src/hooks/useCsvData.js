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
