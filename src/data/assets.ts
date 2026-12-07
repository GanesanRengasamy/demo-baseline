export interface Asset {
  tag: string
  name: string
  type: string
  owner: string
  status: string
  location: string
}

const types = [
  { type: 'Laptop', names: ['Dell Latitude 7440', 'MacBook Pro 14', 'ThinkPad T14'] },
  { type: 'Desktop', names: ['HP EliteDesk 800', 'Dell OptiPlex 7010'] },
  { type: 'Monitor', names: ['Dell U2723QE', 'LG 27UP850'] },
  { type: 'Server', names: ['PowerEdge R750', 'ProLiant DL380'] },
  { type: 'Network', names: ['Cisco Catalyst 9200', 'Ubiquiti UniFi AP'] },
  { type: 'Phone', names: ['iPhone 15', 'Galaxy S24'] },
  { type: 'Printer', names: ['HP LaserJet M507', 'Brother HL-L8360'] },
]
const owners = ['Alice Johnson', 'Bob Smith', 'Carla Gomez', 'Dev Patel', 'Emma Brown', 'Farid Khan', 'Grace Lee', 'Hiro Tanaka']
const statuses = ['In Use', 'In Stock', 'In Repair', 'Retired']
const locations = ['New York', 'London', 'Berlin', 'Singapore', 'Sydney', 'Toronto']

export const assets: Asset[] = Array.from({ length: 200 }, (_, i) => {
  const t = types[i % types.length]
  return {
    tag: `AST-${String(i + 1).padStart(4, '0')}`,
    name: t.names[(i * 3) % t.names.length],
    type: t.type,
    owner: owners[(i * 5) % owners.length],
    status: statuses[(i * 7) % statuses.length],
    location: locations[(i * 11) % locations.length],
  }
})
