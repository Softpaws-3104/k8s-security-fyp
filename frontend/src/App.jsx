import { useEffect, useState } from 'react'
import {
  Activity, Shield, ShieldAlert, LayoutDashboard, Boxes,
  Network, Users, FileText, Settings, Search, Bell,
  ChevronDown, Server, Container, CheckCircle2,
  AlertTriangle, Clock, ArrowUpRight, Menu, X,
  Zap, Terminal, LockKeyhole, Globe, MoreHorizontal
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import './App.css'

const trafficData = [
  { time: '09:00', normal: 35, suspicious: 8 },
  { time: '10:00', normal: 48, suspicious: 12 },
  { time: '11:00', normal: 42, suspicious: 9 },
  { time: '12:00', normal: 65, suspicious: 18 },
  { time: '13:00', normal: 54, suspicious: 11 },
  { time: '14:00', normal: 78, suspicious: 25 },
  { time: '15:00', normal: 62, suspicious: 14 },
  { time: '16:00', normal: 88, suspicious: 20 },
  { time: '17:00', normal: 72, suspicious: 16 },
]

const events = [
  { name: 'Shell spawned inside container', namespace: 'k8s-net-test', severity: 'High', time: '2 min ago', icon: Terminal },
  { name: 'Sensitive file access detected', namespace: 'default', severity: 'Critical', time: '14 min ago', icon: LockKeyhole },
  { name: 'Package manager executed', namespace: 'vulnerable', severity: 'Medium', time: '32 min ago', icon: Boxes },
  { name: 'Network policy configuration changed', namespace: 'kube-system', severity: 'Low', time: '1 hour ago', icon: Network },
]

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Threat Detection', icon: ShieldAlert },
  { label: 'Kubernetes', icon: Boxes },
  { label: 'Network Security', icon: Network },
  { label: 'Access Control', icon: Users },
  { label: 'Reports', icon: FileText },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [k8sSearch, setK8sSearch] = useState('')
  const [namespaceFilter, setNamespaceFilter] = useState('All')
  const [nodes, setNodes] = useState([])
  const [pods, setPods] = useState([])
  const [clusterLoading, setClusterLoading] = useState(true)
  const [clusterError, setClusterError] = useState('')
  const [falcoEvents, setFalcoEvents] = useState([])
  const [falcoLoading, setFalcoLoading] = useState(true)
  const [falcoError, setFalcoError] = useState('')
  const [falcoSource, setFalcoSource] = useState('unknown')
  const [networkPolicies, setNetworkPolicies] = useState([])
  const [networkLoading, setNetworkLoading] = useState(true)
  const [networkError, setNetworkError] = useState('')
  const [networkSource, setNetworkSource] = useState('unknown')
  const [rbacData, setRbacData] = useState(null)
  const [rbacLoading, setRbacLoading] = useState(true)
  const [rbacError, setRbacError] = useState('')
useEffect(() => {
  let cancelled = false

  async function loadClusterData() {
    try {
      const [nodesResponse, podsResponse] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/cluster/nodes'),
        fetch('http://127.0.0.1:8000/api/cluster/pods'),
      ])

      if (!nodesResponse.ok || !podsResponse.ok) {
        throw new Error('Backend request failed')
      }

      const [nodesData, podsData] = await Promise.all([
        nodesResponse.json(),
        podsResponse.json(),
      ])

      if (!cancelled) {
        setNodes(nodesData.nodes ?? [])
        setPods(podsData.pods ?? [])
        setClusterError('')
      }
    } catch {
      if (!cancelled) {
        setClusterError('Unable to load live Kubernetes data. Check that the backend is running.')
      }
    } finally {
      if (!cancelled) setClusterLoading(false)
    }
  }

  loadClusterData()
  const intervalId = setInterval(loadClusterData, 15000)

  return () => {
    cancelled = true
    clearInterval(intervalId)
  }
}, [])
useEffect(() => {
  let cancelled = false

  async function loadNetworkPolicies() {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/network/policies'
      )

      if (!response.ok) {
        throw new Error('Network policy API request failed')
      }

      const data = await response.json()

      if (!cancelled) {
        setNetworkPolicies(data.policies ?? [])
        setNetworkSource(data.source ?? 'unknown')
        setNetworkError('')
      }
    } catch {
      if (!cancelled) {
        setNetworkError('Unable to retrieve live NetworkPolicies.')
      }
    } finally {
      if (!cancelled) setNetworkLoading(false)
    }
  }

  loadNetworkPolicies()
  const intervalId = setInterval(loadNetworkPolicies, 15000)

  return () => {
    cancelled = true
    clearInterval(intervalId)
  }
}, [])

useEffect(() => {
  let cancelled = false

  async function loadRbacData() {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/rbac/overview'
      )

      if (!response.ok) {
        throw new Error('RBAC API request failed')
      }

      const data = await response.json()

      if (!cancelled) {
        setRbacData(data)
        setRbacError('')
      }
    } catch {
      if (!cancelled) {
        setRbacError('Unable to retrieve live RBAC data.')
      }
    } finally {
      if (!cancelled) setRbacLoading(false)
    }
  }

  loadRbacData()
  const intervalId = setInterval(loadRbacData, 15000)

  return () => {
    cancelled = true
    clearInterval(intervalId)
  }
}, [])
useEffect(() => {
  let cancelled = false
  async function loadFalcoEvents() {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/security/events?limit=100'
      )

      if (!response.ok) {
        throw new Error('Falco API request failed')
      }

      const data = await response.json()

      if (!cancelled) {
        setFalcoEvents(data.events ?? [])
        setFalcoSource(data.source ?? 'unknown')
        setFalcoError('')
      }
    } catch {
      if (!cancelled) {
        setFalcoError('Unable to retrieve Falco security events.')
      }
    } finally {
      if (!cancelled) setFalcoLoading(false)
    }
  }

  loadFalcoEvents()
  const intervalId = setInterval(loadFalcoEvents, 15000)

  return () => {
    cancelled = true
    clearInterval(intervalId)
  }
}, [])

 
  const readyNodes = nodes.filter(node => node.status === 'Ready').length
  const runningPods = pods.filter(pod => pod.status === 'Running').length
  const readyPods = pods.filter(
  pod => pod.total_containers > 0 &&
         pod.ready_containers === pod.total_containers
).length

const namespaces = [
  'All',
  ...new Set(pods.map(pod => pod.namespace).filter(Boolean)),
]

const filteredPods = pods.filter(pod => {
  const matchesNamespace =
    namespaceFilter === 'All' || pod.namespace === namespaceFilter

  const search = k8sSearch.toLowerCase()

  const matchesSearch =
    pod.name.toLowerCase().includes(search) ||
    pod.namespace.toLowerCase().includes(search) ||
    (pod.node || '').toLowerCase().includes(search) ||
    (pod.status || '').toLowerCase().includes(search)

  return matchesNamespace && matchesSearch
})

const stats = [
  {
    label: 'Cluster Status',
    value: clusterLoading
      ? 'Loading'
      : clusterError
        ? 'Unavailable'
        : nodes.length > 0 && readyNodes === nodes.length
          ? 'Healthy'
          : 'Attention',
    detail: clusterLoading
      ? 'Connecting to cluster...'
      : `${readyNodes}/${nodes.length} nodes ready`,
    icon: Shield,
    color: clusterError ? 'orange' : 'green',
    trend: clusterError ? 'API offline' : 'Live Kubernetes',
  },
  {
    label: 'Total Nodes',
    value: clusterLoading ? '—' : String(nodes.length),
    detail: `${readyNodes} ready`,
    icon: Server,
    color: 'blue',
    trend: 'Live data',
  },
  {
    label: 'Running Pods',
    value: clusterLoading ? '—' : String(runningPods),
    detail: `${readyPods} ready · ${pods.length} total pods`,
    icon: Container,
    color: 'purple',
    trend: 'Live data',
  },
  {
    label: 'Security Alerts',
    value: '08',
    detail: 'Illustrative Falco events',
    icon: ShieldAlert,
    color: 'orange',
    trend: 'Demo data',
  },
]  

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={23} /></div>
          <div>
            <div className="brand-name">Kube<span>Sentinel</span></div>
            <div className="brand-subtitle">SECURITY OPERATIONS</div>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>

        <div className="workspace">
          <div className="workspace-icon"><Boxes size={17}/></div>
          <div className="workspace-info">
            <strong>Local Cluster</strong>
            <span>Kind · Calico</span>
          </div>
          <ChevronDown size={15} className="muted"/>
        </div>

        <div className="nav-heading">PLATFORM</div>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${activePage === label ? 'active' : ''}`}
              onClick={() => { setActivePage(label); setSidebarOpen(false) }}
            >
              <Icon size={18}/>
              <span>{label}</span>
              {label === 'Threat Detection' && <span className="nav-count">8</span>}
            </button>
          ))}
        </nav>

        <div className="nav-heading tools-heading">SYSTEM</div>
        <button className="nav-link"><Settings size={18}/><span>Settings</span></button>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-title">
              <span className={`status-dot ${clusterLoading ? "orange-dot" : clusterError ? "red-dot" : "green-dot"}`}/>
              Kubernetes Cluster
            </div>
            <p>{clusterLoading ? "Checking Kubernetes connection..." : clusterError ? "Kubernetes connection error." : "Kubernetes API connected."}</p>
            <span className="connection-label">
              {clusterLoading ? "CONNECTING" : clusterError ? "CLUSTER OFFLINE" : "CLUSTER CONNECTED"}
            </span>
          </div>
          <div className="profile">
            <div className="avatar">KS</div>
            <div className="profile-info"><strong>Security Admin</strong><span>Project workspace</span></div>
            <MoreHorizontal size={19} className="muted"/>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
            <div className="breadcrumb">Platform <span>/</span> <strong>{activePage}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="environment-pill">
              <span className={`status-dot ${(clusterLoading || falcoLoading) ? "orange-dot" : (clusterError || falcoError) ? "red-dot" : "green-dot"}`}/>
              {(clusterLoading || falcoLoading) ? "CONNECTING" : (clusterError || falcoError) ? "CONNECTION ISSUE" : "LIVE ENVIRONMENT"}
            </div>
            <button className="icon-button" aria-label="Search"><Search size={19}/></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19}/><i/></button>
            <div className="top-avatar">KS</div>
          </div>
        </header>

        <div className="page-container">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><Activity size={14}/> SECURITY OVERVIEW</div>
              <h1>{activePage === 'Overview' ? 'Dashboard' : activePage}</h1>
              <p>Monitor your Kubernetes environment and security posture.</p>
            </div>
            <div className="heading-right">
             <span className="updated-label">
               <Clock size={14}/>
               {activePage === 'Threat Detection'
    ? (falcoError ? 'Falco connection unavailable' : falcoLoading ? 'Connecting to Falco...' : 'Live Falco data')
    : activePage === 'Kubernetes'
      ? (clusterError ? 'Kubernetes connection unavailable' : clusterLoading ? 'Connecting to Kubernetes...' : 'Live Kubernetes data')
      : 'Mixed data · Demo metrics'}
       </span>
              <button className="date-button">Today <ChevronDown size={15}/></button>
            </div>
          </div>



{activePage === 'Threat Detection' && (
  <section className="k8s-workspace">

    <div className="section-notice">
      <ShieldAlert size={18}/>
      <div>
        <strong>Falco Runtime Monitoring</strong>
        <p>
          {falcoError
            ? falcoError
            : falcoLoading
              ? 'Connecting to Falco...'
              : `Source: ${falcoSource} · ${falcoEvents.length} events retrieved · Auto-refresh every 15 seconds`}
        </p>
      </div>
    </div>

    <section className="stats-grid">
      <article className="stat-card">
        <div className="stat-top">
          <span>Total Events</span>
          <div className="stat-icon blue"><Activity size={19}/></div>
        </div>
        <div className="stat-value">{falcoEvents.length}</div>
        <div className="stat-bottom">
          <span>Retrieved from Falco</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Critical Events</span>
          <div className="stat-icon orange"><AlertTriangle size={19}/></div>
        </div>
        <div className="stat-value">
          {falcoEvents.filter(e => e.priority?.toLowerCase() === 'critical').length}
        </div>
        <div className="stat-bottom">
          <span>Require review</span>
          <span className="stat-trend orange">Falco priority</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>High Priority</span>
          <div className="stat-icon purple"><ShieldAlert size={19}/></div>
        </div>
        <div className="stat-value">
          {falcoEvents.filter(e => e.priority?.toLowerCase() === 'error' || e.priority?.toLowerCase() === 'warning').length}
        </div>
        <div className="stat-bottom">
          <span>Warning / Error</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Falco Security Events</h2>
          <p>Runtime events collected from your Kubernetes cluster</p>
        </div>
      </div>

      <div className="table-scroll">
        <table className="events-table">
          <thead>
            <tr>
              <th>RULE</th>
              <th>PRIORITY</th>
              <th>NAMESPACE</th>
              <th>CONTAINER</th>
              <th>PROCESS</th>
              <th>TIME</th>
            </tr>
          </thead>
          <tbody>
            {falcoEvents.map((event, index) => {
              const fields = event.output_fields || {}
              const priority = event.priority || 'Unknown'
              const namespace = fields['k8s.ns.name'] || '—'
              const container = fields['container.name'] || fields['container.name'] || fields['k8s.pod.name'] || '—'
              const process = fields['proc.name'] || '—'

              return (
                <tr key={`${event.time}-${index}`}>
                  <td>
                    <div className="event-name">
                      <div className="event-icon">
                        <ShieldAlert size={16}/>
                      </div>
                      {event.rule}
                    </div>
                  </td>
                  <td>
                    <span className={`severity ${
                      priority.toLowerCase() === 'critical' ? 'high' :
                      priority.toLowerCase() === 'warning' ? 'medium' : 'low'
                    }`}>
                      {priority}
                    </span>
                  </td>
                  <td><span className="namespace">{namespace}</span></td>
                  <td>{container}</td>
                  <td>{process}</td>
                  <td className="event-time">{event.time || '—'}</td>
                </tr>
              )
            })}

            {!falcoLoading && falcoEvents.length === 0 && (
              <tr>
                <td colSpan="6">
                  {falcoError || 'No Falco events available.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="events-footer">
        <span>Showing {falcoEvents.length} events</span>
        <span>Source: {falcoSource === 'live' ? 'Live Falco API' : falcoSource}</span>
      </div>
    </section>

    <div className="section-notice">
      <AlertTriangle size={18}/>
      <div>
        <strong>Important: Event interpretation</strong>
        <p>Falco priority indicates event severity. An event is not automatically a confirmed attack; investigate its context before classifying it as malicious.</p>
      </div>
    </div>

  </section>
)}


         
{activePage === 'Kubernetes' && (
  <section className="k8s-workspace">

    <div className="section-notice">
      <Activity size={18}/>
      <div>
        <strong>Live Kubernetes connection</strong>
        <p>
          {clusterError
            ? clusterError
            : clusterLoading
              ? 'Loading cluster information...'
              : `Connected to Kubernetes API · ${nodes.length} node(s) · ${pods.length} pods`}
        </p>
      </div>
    </div>

    <section className="stats-grid">
      <article className="stat-card">
        <div className="stat-top">
          <span>Total Nodes</span>
          <div className="stat-icon blue"><Server size={19}/></div>
        </div>
        <div className="stat-value">{nodes.length}</div>
        <div className="stat-bottom">
          <span>{readyNodes} ready</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Total Pods</span>
          <div className="stat-icon purple"><Container size={19}/></div>
        </div>
        <div className="stat-value">{pods.length}</div>
        <div className="stat-bottom">
          <span>{runningPods} running</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Ready Pods</span>
          <div className="stat-icon green"><CheckCircle2 size={19}/></div>
        </div>
        <div className="stat-value">{readyPods}</div>
        <div className="stat-bottom">
          <span>Of {pods.length} total pods</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Unhealthy Pods</span>
          <div className="stat-icon orange"><AlertTriangle size={19}/></div>
        </div>
        <div className="stat-value">
          {pods.filter(pod =>
            pod.status !== 'Running' &&
            pod.status !== 'Succeeded'
          ).length +
          pods.filter(pod =>
            pod.status === 'Running' &&
            pod.total_containers > 0 &&
            pod.ready_containers < pod.total_containers
          ).length}
        </div>
        <div className="stat-bottom">
          <span>Require investigation</span>
          <span className="stat-trend orange">Live data</span>
        </div>
      </article>
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Cluster Nodes</h2>
          <p>Live node information from Kubernetes API</p>
        </div>
      </div>

      <div className="table-scroll">
        <table className="events-table">
          <thead>
            <tr>
              <th>NODE NAME</th>
              <th>STATUS</th>
              <th>INTERNAL IP</th>
              <th>KUBERNETES VERSION</th>
              <th>CONTAINER RUNTIME</th>
            </tr>
          </thead>
          <tbody>
            {nodes.map(node => (
              <tr key={node.name}>
                <td>{node.name}</td>
                <td>
                  <span className={`severity ${node.status === 'Ready' ? 'low' : 'high'}`}>
                    {node.status}
                  </span>
                </td>
                <td>{node.internal_ip || '—'}</td>
                <td>{node.kubernetes_version || '—'}</td>
                <td>{node.container_runtime || '—'}</td>
              </tr>
            ))}
            {!clusterLoading && nodes.length === 0 && (
              <tr><td colSpan="5">No node information available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Cluster Pods</h2>
          <p>Live workloads across all namespaces</p>
        </div>
      </div>

      <div className="k8s-filters">
        <input
          type="text"
          placeholder="Search pods, namespaces or nodes..."
          value={k8sSearch}
          onChange={event => setK8sSearch(event.target.value)}
        />

        <select
          value={namespaceFilter}
          onChange={event => setNamespaceFilter(event.target.value)}
        >
          {namespaces.map(namespace => (
            <option key={namespace} value={namespace}>
              {namespace === 'All' ? 'All namespaces' : namespace}
            </option>
          ))}
        </select>
      </div>

      <div className="table-scroll">
        <table className="events-table">
          <thead>
            <tr>
              <th>POD NAME</th>
              <th>NAMESPACE</th>
              <th>STATUS</th>
              <th>READY</th>
              <th>RESTARTS</th>
              <th>HEALTH</th>
              <th>NODE</th>
            </tr>
          </thead>
          <tbody>
            {filteredPods.map(pod => (
              <tr key={`${pod.namespace}-${pod.name}`}>
                <td>{pod.name}</td>
                <td><span className="namespace">{pod.namespace}</span></td>
                <td>
                  <span className={`severity ${
                    pod.status === 'Running' ? 'low' :
                    pod.status === 'Succeeded' ? 'medium' : 'high'
                  }`}>
                    {pod.status}
                  </span>
                </td>
                <td>
                  {pod.ready_containers}/{pod.total_containers}
                </td>
                <td>{pod.restart_count ?? 0}</td>
                <td>
                  <span className={`severity ${pod.healthy ? 'low' : 'high'}`}>
                    {pod.healthy ? 'Healthy' : 'Unhealthy'}
                  </span>
                  {!pod.healthy && pod.container_reasons?.length > 0 && (
                    <small className="pod-health-reason">
                      {pod.container_reasons.join(', ')}
                    </small>
                  )}
                </td>
                <td>{pod.node || '—'}</td>
              </tr>
            ))}

            {filteredPods.length === 0 && (
              <tr>
                <td colSpan="7">No matching pods found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="events-footer">
        <span>Showing {filteredPods.length} of {pods.length} pods</span>
        <span>Source: Live Kubernetes API</span>
      </div>
    </section>

  </section>
          )}

{activePage === 'Network Security' && (
  <section className="k8s-workspace">

    <div className="section-notice">
      <Network size={18}/>
      <div>
        <strong>Live Network Security Monitoring</strong>
        <p>
          {networkError
            ? networkError
            : networkLoading
              ? 'Loading NetworkPolicies...'
              : `Connected to Kubernetes API · ${networkPolicies.length} NetworkPolicies`}
        </p>
      </div>
    </div>

    <section className="stats-grid">
      <article className="stat-card">
        <div className="stat-top">
          <span>Total Policies</span>
          <div className="stat-icon blue"><Shield size={19}/></div>
        </div>
        <div className="stat-value">{networkPolicies.length}</div>
        <div className="stat-bottom">
          <span>Cluster-wide</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Namespaces Covered</span>
          <div className="stat-icon purple"><Boxes size={19}/></div>
        </div>
        <div className="stat-value">
          {new Set(networkPolicies.map(policy => policy.namespace)).size}
        </div>
        <div className="stat-bottom">
          <span>With policies</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Ingress Policies</span>
          <div className="stat-icon green"><ArrowUpRight size={19}/></div>
        </div>
        <div className="stat-value">
          {networkPolicies.filter(policy =>
            policy.ingress_isolated
          ).length}
        </div>
        <div className="stat-bottom">
          <span>Ingress isolation enabled</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Egress Policies</span>
          <div className="stat-icon orange"><Activity size={19}/></div>
        </div>
        <div className="stat-value">
          {networkPolicies.filter(policy =>
            policy.egress_isolated
          ).length}
        </div>
        <div className="stat-bottom">
          <span>Egress isolation enabled</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Network Policies</h2>
          <p>Live Kubernetes NetworkPolicy configuration</p>
        </div>
        <span className="severity low">
          {networkSource === 'live' ? 'LIVE' : networkSource.toUpperCase()}
        </span>
      </div>

      {networkPolicies.map((policy, index) => (
        <article
          key={`${policy.namespace}-${policy.name}-${index}`}
          className="policy-card"
        >
          <div className="panel-header">
            <div>
              <h3>{policy.name}</h3>
              <p>Namespace: {policy.namespace}</p>
            </div>
            <span className="severity medium">
              {policy.policy_types.join(', ')}
            </span>
          </div>

          <div className="policy-details">
            <div>
              <strong>Target Pod Selector</strong>
              <code>{JSON.stringify(policy.pod_selector)}</code>
            </div>

            <div>
              <strong>Ingress Isolation</strong>
              <span>{policy.ingress_isolated ? 'Enabled' : 'Not enabled'}</span>
            </div>

            <div>
              <strong>Egress Isolation</strong>
              <span>{policy.egress_isolated ? 'Enabled' : 'Not enabled'}</span>
            </div>
          </div>

          <div className="policy-rules">
            <strong>Ingress Rules ({policy.ingress_rules.length})</strong>

            {policy.ingress_rules.length === 0 ? (
              <p>No ingress allow rules defined.</p>
            ) : (
              policy.ingress_rules.map((rule, ruleIndex) => (
                <div className="policy-rule" key={ruleIndex}>
                  <strong>Rule {ruleIndex + 1}</strong>

                  <p>
                    Sources: {rule.from?.length
                      ? rule.from.map(source =>
                          source.pod_selector
                            ? `Pod selector ${JSON.stringify(source.pod_selector)}`
                            : source.namespace_selector
                              ? `Namespace selector ${JSON.stringify(source.namespace_selector)}`
                              : source.ip_block
                                ? `IP block ${source.ip_block}`
                                : 'Any source'
                        ).join(', ')
                      : 'Any source'}
                  </p>

                  <p>
                    Ports: {rule.ports?.length
                      ? rule.ports.map(port =>
                          `${port.protocol}/${port.port ?? 'all'}`
                        ).join(', ')
                      : 'All ports'}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="policy-rules">
            <strong>Egress Rules ({policy.egress_rules.length})</strong>
            <p>
              {policy.egress_rules.length === 0
                ? 'No egress allow rules defined.'
                : 'Egress rules are configured.'}
            </p>
          </div>
        </article>
      ))}

      {!networkLoading && networkPolicies.length === 0 && (
        <p>No NetworkPolicies found in the cluster.</p>
      )}

      <div className="events-footer">
        <span>Showing {networkPolicies.length} policies</span>
        <span>Source: {networkSource === 'live' ? 'Live Kubernetes API' : networkSource}</span>
      </div>
    </section>

    <div className="section-notice">
      <AlertTriangle size={18}/>
      <div>
        <strong>Policy interpretation</strong>
        <p>
          NetworkPolicies describe permitted traffic rules. They do not provide
          actual traffic counts or prove that a connection was blocked.
          Effective access depends on all applicable policies and the network
          plugin.
        </p>
      </div>
    </div>

  </section>
)}
{activePage === 'Access Control' && (
  <section className="k8s-workspace">

    <div className="section-notice">
      <Users size={18}/>
      <div>
        <strong>Live RBAC Access Control Monitoring</strong>
        <p>
          {rbacError
            ? rbacError
            : rbacLoading
              ? 'Loading Kubernetes RBAC data...'
              : 'Connected to Kubernetes API · Live RBAC data'}
        </p>
      </div>
    </div>

    <section className="stats-grid">

      <article className="stat-card">
        <div className="stat-top">
          <span>Roles</span>
          <div className="stat-icon blue"><Shield size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.total_roles ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Namespace roles</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>ClusterRoles</span>
          <div className="stat-icon purple"><Boxes size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.total_cluster_roles ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Cluster-level roles</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>RoleBindings</span>
          <div className="stat-icon green"><Users size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.total_role_bindings ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Namespace bindings</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>ClusterRoleBindings</span>
          <div className="stat-icon orange"><LockKeyhole size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.total_cluster_role_bindings ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Cluster-wide bindings</span>
          <span className="stat-trend green">Live data</span>
        </div>
      </article>

    </section>

    <section className="stats-grid">

      <article className="stat-card">
        <div className="stat-top">
          <span>Broad Permission Roles</span>
          <div className="stat-icon orange"><AlertTriangle size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.broad_permission_roles ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Wildcard permissions</span>
          <span className="stat-trend">Review required</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-top">
          <span>Cluster Admin Bindings</span>
          <div className="stat-icon orange"><ShieldAlert size={19}/></div>
        </div>
        <div className="stat-value">
          {rbacData?.summary?.cluster_admin_bindings ?? 0}
        </div>
        <div className="stat-bottom">
          <span>Highly privileged assignments</span>
          <span className="stat-trend">Review required</span>
        </div>
      </article>

    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Namespace Roles</h2>
          <p>Permissions defined within Kubernetes namespaces</p>
        </div>
        <span className="severity low">LIVE</span>
      </div>

      {(rbacData?.roles ?? []).map((role, index) => (
        <article className="policy-card" key={`${role.namespace}-${role.name}-${index}`}>
          <div className="panel-header">
            <div>
              <h3>{role.name}</h3>
              <p>Namespace: {role.namespace}</p>
            </div>
            <span className="severity low">ROLE</span>
          </div>

          {role.rules.map((rule, ruleIndex) => (
            <div className="policy-rule" key={ruleIndex}>
              <strong>Permission Rule {ruleIndex + 1}</strong>
              <p>API Groups: {rule.api_groups.join(', ') || 'None'}</p>
              <p>Resources: {rule.resources.join(', ') || 'None'}</p>
              <p>Verbs: {rule.verbs.join(', ') || 'None'}</p>
              {rule.broad_access && (
                <span className="severity high">Broad permission — review</span>
              )}
            </div>
          ))}
        </article>
      ))}
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Role Bindings</h2>
          <p>Subjects assigned to namespace-level roles</p>
        </div>
      </div>

      {(rbacData?.role_bindings ?? []).map((binding, index) => (
        <article className="policy-card" key={`${binding.namespace}-${binding.name}-${index}`}>
          <h3>{binding.name}</h3>
          <p>Namespace: {binding.namespace}</p>
          <p>
            Assigned Role: {binding.role_ref.kind} / {binding.role_ref.name}
          </p>

          <strong>Subjects</strong>
          {binding.subjects.map((subject, subjectIndex) => (
            <div className="policy-rule" key={subjectIndex}>
              <p>Type: {subject.kind}</p>
              <p>Name: {subject.name}</p>
              <p>Namespace: {subject.namespace || 'Cluster-level'}</p>
            </div>
          ))}
        </article>
      ))}
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>ClusterRoleBindings</h2>
          <p>Cluster-wide role assignments</p>
        </div>
      </div>

      {(rbacData?.cluster_role_bindings ?? []).map((binding, index) => (
        <article className="policy-card" key={`${binding.name}-${index}`}>
          <h3>{binding.name}</h3>
          <p>
            Assigned Role: {binding.role_ref.kind} / {binding.role_ref.name}
          </p>

          <strong>Subjects</strong>
          {binding.subjects.map((subject, subjectIndex) => (
            <div className="policy-rule" key={subjectIndex}>
              <p>Type: {subject.kind}</p>
              <p>Name: {subject.name}</p>
              <p>Namespace: {subject.namespace || 'Cluster-level'}</p>
            </div>
          ))}

          {binding.role_ref.name === 'cluster-admin' && (
            <span className="severity high">
              Highly privileged assignment
            </span>
          )}
        </article>
      ))}
    </section>

    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>ClusterRoles</h2>
          <p>Cluster-level permission definitions</p>
        </div>
      </div>

      {(rbacData?.cluster_roles ?? []).map((role, index) => (
        <article className="policy-card" key={`${role.name}-${index}`}>
          <h3>{role.name}</h3>

          {role.rules.map((rule, ruleIndex) => (
            <div className="policy-rule" key={ruleIndex}>
              <strong>Permission Rule {ruleIndex + 1}</strong>
              <p>API Groups: {rule.api_groups.join(', ') || 'None'}</p>
              <p>Resources: {rule.resources.join(', ') || 'None'}</p>
              <p>Verbs: {rule.verbs.join(', ') || 'None'}</p>
              {rule.broad_access && (
                <span className="severity high">Broad permission — review</span>
              )}
            </div>
          ))}
        </article>
      ))}
    </section>

    <div className="section-notice">
      <AlertTriangle size={18}/>
      <div>
        <strong>RBAC Security Information</strong>
        <p>
          Wildcard permissions and cluster-admin assignments are flagged
          for review. A role definition alone does not establish who has
          access; bindings determine which subjects receive permissions.
        </p>
      </div>
    </div>

    <div className="events-footer">
      <span>
        Source: {rbacData?.source === 'live' ? 'Live Kubernetes API' : 'Unavailable'}
      </span>
      <span>Refresh interval: 15 seconds</span>
    </div>

  </section>
)}
          <div className="demo-banner">
            <div className="demo-banner-icon"><AlertTriangle size={17}/></div>
            <div><strong>Demonstration mode</strong><span> All metrics and events below are illustrative sample data, not readings from your Kubernetes cluster.</span></div>
            <span className="demo-tag">DEMO</span>
          </div>

          <section className="stats-grid">
            {stats.map(({ label, value, detail, icon: Icon, color, trend }) => (
              <article className="stat-card" key={label}>
                <div className="stat-top"><span>{label}</span><div className={`stat-icon ${color}`}><Icon size={19}/></div></div>
                <div className="stat-value">{value}</div>
                <div className="stat-bottom"><span>{detail}</span><span className={`stat-trend ${color}`}>{trend}</span></div>
              </article>
            ))}
          </section>

          <section className="content-grid">
            <article className="panel traffic-panel">
              <div className="panel-header">
                <div><h2>Network traffic</h2><p>Illustrative traffic activity over time</p></div>
                <button className="period-button">Last 9 hours <ChevronDown size={14}/></button>
              </div>
              <div className="chart-legend">









                <span><i className="legend-dot normal"/> Normal traffic</span>
                <span><i className="legend-dot suspicious"/> Suspicious traffic</span>
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trafficData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="normalFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3988f5" stopOpacity={0.24}/><stop offset="100%" stopColor="#3988f5" stopOpacity={0}/></linearGradient>
                      <linearGradient id="suspiciousFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f59e45" stopOpacity={0.2}/><stop offset="100%" stopColor="#f59e45" stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#202c40" strokeDasharray="3 5" vertical={false}/>
                    <XAxis dataKey="time" tick={{ fill: '#8492a8', fontSize: 11 }} axisLine={false} tickLine={false} dy={9}/>
                    <YAxis tick={{ fill: '#8492a8', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={{ background: '#111c2d', border: '1px solid #29374d', borderRadius: 9, color: '#e8edf5', fontSize: 12 }} />
                    <Area type="monotone" dataKey="normal" name="Normal" stroke="#3988f5" strokeWidth={2} fill="url(#normalFill)"/>
                    <Area type="monotone" dataKey="suspicious" name="Suspicious" stroke="#f59e45" strokeWidth={2} fill="url(#suspiciousFill)"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel posture-panel">
              <div className="panel-header"><div><h2>Security posture</h2><p>Illustrative assessment</p></div><button className="more-button"><MoreHorizontal size={19}/></button></div>
              <div className="posture-score">
                <div className="score-ring"><div><strong>86</strong><span>/ 100</span></div></div>
                <div className="score-copy"><strong>Good posture</strong><span>Sample score only</span><small><ArrowUpRight size={13}/> Demo assessment</small></div>
              </div>
              <div className="posture-divider"/>
              <div className="posture-row"><span><CheckCircle2 size={16}/> Network policies</span><strong className="good-text">Configured</strong></div>
              <div className="posture-row"><span><CheckCircle2 size={16}/> RBAC controls</span><strong className="good-text">Configured</strong></div>
              <div className="posture-row"><span><AlertTriangle size={16}/> Runtime alerts</span><strong className="warning-text">Review</strong></div>
              <div className="posture-row"><span><CheckCircle2 size={16}/> Pod security</span><strong className="good-text">Enabled</strong></div>
            </article>
          </section>

          <section className="panel events-panel">
            <div className="panel-header events-header">
              <div><h2>Recent security events</h2><p>Sample events inspired by the project's Falco rules</p></div>
              <button className="view-all" onClick={() => setActivePage('Threat Detection')}>View all events <ArrowUpRight size={15}/></button>
            </div>
            <div className="table-scroll">
              <table className="events-table">
                <thead><tr><th>EVENT</th><th>NAMESPACE</th><th>SEVERITY</th><th>TIME</th><th></th></tr></thead>
                <tbody>
                  {events.map(({ name, namespace, severity, time, icon: Icon }) => (
                    <tr key={name}>
                      <td><div className="event-name"><div className="event-icon"><Icon size={16}/></div>{name}</div></td>
                      <td><span className="namespace">{namespace}</span></td>
                      <td><span className={`severity ${severity.toLowerCase()}`}>{severity}</span></td>
                      <td className="event-time">{time}</td>
                      <td><button className="row-more" aria-label="Event options"><MoreHorizontal size={18}/></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="events-footer"><span>Showing 4 illustrative events</span><span>Source: Demo dataset</span></div>
          </section>

          <footer className="footer">
            <span><Shield size={14}/> KubeSentinel <span className="footer-version">v0.1.0</span></span>
            <span><Globe size={13}/> Kubernetes Security Project</span>
            <span><Zap size={13}/> React · Vite · Tailwind CSS</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
