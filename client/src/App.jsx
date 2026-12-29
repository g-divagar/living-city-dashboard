
import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import './App.css'

function App() {
  const [city, setCity] = useState(null)
  const [connected, setConnected] = useState(true)
  const [loading, setLoading] = useState(true)
  const [pendingActions, setPendingActions] = useState({})
  const [messages, setMessages] = useState({})
  const [highlightedDistrict, setHighlightedDistrict] = useState(null)
  const [events, setEvents] = useState([])
  const [history, setHistory] = useState([])
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [expandedDistrictIds, setExpandedDistrictIds] = useState([])
  const [currentTime, setCurrentTime] = useState(Date.now())

  // Fetch live city data
  useEffect(() => {
    const fetchCity = async () => {
      try {
        const response = await fetch('/api/city')
        if (!response.ok) throw new Error('Server error')

        const data = await response.json()
        setCity(data)
        setConnected(true)
      } catch (error) {
        setConnected(false)
      } finally {
        setLoading(false)
      }
    }

    fetchCity()
    const interval = setInterval(fetchCity, 2000)
    return () => clearInterval(interval)
  }, [])

  // Fetch live events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('/api/events')
        if (!response.ok) throw new Error('Failed to fetch events')

        const data = await response.json()
        setEvents([...data].reverse())
      } catch (error) {
        console.error('Event fetch error:', error)
      }
    }

    fetchEvents()
    const interval = setInterval(fetchEvents, 2000)
    return () => clearInterval(interval)
  }, [])

  // Fetch historical data
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/city/history?limit=20')
        if (!response.ok) throw new Error('Failed to fetch history')

        const data = await response.json()
        setHistory(data)
      } catch (error) {
        console.error('History fetch error:', error)
      }
    }

    fetchHistory()
    const interval = setInterval(fetchHistory, 5000)
    return () => clearInterval(interval)
  }, [])

  // Update event durations every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // District actions
  async function handleAction(districtId, action) {
    setPendingActions((previous) => ({
      ...previous,
      [districtId]: true,
    }))

    setMessages((previous) => ({
      ...previous,
      [districtId]: '',
    }))

    try {
      const response = await fetch(`/api/districts/${districtId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Action failed')
      }

      setMessages((previous) => ({
        ...previous,
        [districtId]: data.message || 'Action successful!',
      }))

      setHighlightedDistrict(districtId)

      setTimeout(() => {
        setHighlightedDistrict((current) =>
          current === districtId ? null : current
        )
      }, 1500)
    } catch (error) {
      setMessages((previous) => ({
        ...previous,
        [districtId]: error.message,
      }))
    } finally {
      setPendingActions((previous) => ({
        ...previous,
        [districtId]: false,
      }))
    }
  }

  // Filter and sort districts
  const filteredDistricts = city?.districts
    ?.filter((district) => {
      if (filterStatus === 'on') return district.powerOn
      if (filterStatus === 'off') return !district.powerOn
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      }

      return a[sortBy] - b[sortBy]
    }) || []

  function getLevel(value) {
    if (value < 40) return 'low'
    if (value < 70) return 'medium'
    return 'high'
  }

  function getEventDuration(startedAt) {
    const startTime =
      typeof startedAt === 'number'
        ? startedAt < 1000000000000
          ? startedAt * 1000
          : startedAt
        : new Date(startedAt).getTime()

    if (Number.isNaN(startTime)) return 'Unknown'

    const elapsedSeconds = Math.max(
      0,
      Math.floor((currentTime - startTime) / 1000)
    )

    const minutes = Math.floor(elapsedSeconds / 60)
    const seconds = elapsedSeconds % 60

    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60)
      const remainingMinutes = minutes % 60
      return `${hours}h ${remainingMinutes}m`
    }

    return `${minutes}m ${seconds}s`
  }

  function formatTime(timestamp) {
    const value =
      typeof timestamp === 'number' && timestamp < 1000000000000
        ? timestamp * 1000
        : timestamp

    return new Date(value).toLocaleTimeString()
  }

  if (loading) {
    return <div className="loading">Loading Living City...</div>
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>THE LIVING CITY</h1>
          <p>Smart City Monitoring System</p>
        </div>

        <span className={connected ? 'online' : 'offline'}>
          {connected ? '● SYSTEM ONLINE' : '● CONNECTION LOST'}
        </span>
      </header>

      {!connected && (
        <div className="connection-banner">
          Connection lost. Trying to reconnect...
        </div>
      )}

      {city && (
        <>
          {/* City Summary */}
          <section className="summary">
            <div className="summary-card">
              <p>Average Traffic</p>
              <h2>{city.summary.avgTraffic}%</h2>
            </div>

            <div className="summary-card">
              <p>Average Power</p>
              <h2>{city.summary.avgPower}%</h2>
            </div>

            <div className="summary-card">
              <p>Average Pollution</p>
              <h2>{city.summary.avgPollution}%</h2>
            </div>

            <div className="summary-card">
              <p>City Happiness</p>
              <h2>{city.summary.happiness}/100</h2>
            </div>
          </section>

          {/* District Overview */}
          <h2 className="section-title">District Overview</h2>

          {/* Filters and Sorting */}
          <div className="district-controls">
            <div className="control-group">
              <label htmlFor="filter-status">Filter districts</label>
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Districts</option>
                <option value="on">Power On</option>
                <option value="off">Power Off</option>
              </select>
            </div>

            <div className="control-group">
              <label htmlFor="sort-by">Sort districts by</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Name</option>
                <option value="traffic">Traffic</option>
                <option value="power">Power</option>
                <option value="pollution">Pollution</option>
              </select>
            </div>
          </div>

          {/* Expandable District Cards */}
          <section className="district-grid">
            {filteredDistricts.map((district) => {
              const isExpanded = expandedDistrictIds.includes(district.id)

              const districtEvents = events
                .filter((event) =>
                  event.message
                    ?.toLowerCase()
                    .includes(district.name.toLowerCase())
                )
                .slice(0, 3)

              return (
                <div
                  className={`district-card ${
                    !district.powerOn ? 'power-off' : ''
                  } ${
                    highlightedDistrict === district.id ? 'highlighted' : ''
                  } ${isExpanded ? 'expanded' : ''}`}
                  key={district.id}
                >
                  {/* Always-visible card header */}
                  <button
                    className="district-toggle"
                    onClick={() => {
                      setExpandedDistrictIds((previous) =>
                        previous.includes(district.id)
                          ? previous.filter((id) => id !== district.id)
                          : [...previous, district.id]
                      )
                    }}
                    aria-expanded={isExpanded}
                  >
                    <span className="district-card-name">
                      {district.name}
                    </span>

                    <span
                      className={`power-badge ${
                        district.powerOn ? 'power-on' : 'power-off-badge'
                      }`}
                    >
                      {district.powerOn ? 'POWER ON' : 'POWER OFF'}
                    </span>

                    <span className={`arrow ${isExpanded ? 'rotated' : ''}`}>
                      ▼
                    </span>
                  </button>

                  {/* Details appear only when expanded */}
                  {isExpanded && (
                    <div className="district-details">
                      <div className="detail-metrics">
                        {['traffic', 'power', 'pollution'].map((metric) => (
                          <div className="metric" key={metric}>
                            <div className="metric-heading">
                              <span>{metric.toUpperCase()}</span>
                              <strong>{district[metric]}%</strong>
                            </div>

                            <div className="progress">
                              <div
                                className={`progress-fill ${getLevel(
                                  district[metric]
                                )}`}
                                style={{
                                  width: `${district[metric]}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Active incident */}
                      {district.activeEvent && (
                        <div className="event-warning">
                          <strong>
                            ⚠{' '}
                            {district.activeEvent.type.replace('_', ' ')}
                          </strong>

                          <p>
                            Active for:{' '}
                            {getEventDuration(
                              district.activeEvent.startedAt
                            )}
                          </p>
                        </div>
                      )}

                      {!district.activeEvent && (
                        <p className="no-incident">
                          No active incidents in this district.
                        </p>
                      )}

                      {/* District Actions */}
                      <h3 className="detail-subtitle">District Actions</h3>

                      <div className="district-actions">
                        <button
                          onClick={() =>
                            handleAction(district.id, 'add_bus')
                          }
                          disabled={pendingActions[district.id]}
                        >
                          Add Bus
                        </button>

                        <button
                          onClick={() =>
                            handleAction(district.id, 'plant_trees')
                          }
                          disabled={pendingActions[district.id]}
                        >
                          Plant Trees
                        </button>

                        <button
                          onClick={() =>
                            handleAction(district.id, 'toggle_power')
                          }
                          disabled={pendingActions[district.id]}
                        >
                          Toggle Power
                        </button>
                      </div>

                      {messages[district.id] && (
                        <p className="action-message">
                          {messages[district.id]}
                        </p>
                      )}

                      {/* Recent District Events */}
                      <h3 className="detail-subtitle">
                        Recent District Events
                      </h3>

                      {districtEvents.length === 0 ? (
                        <p className="empty-events">
                          No recent events for this district.
                        </p>
                      ) : (
                        <div className="district-event-list">
                          {districtEvents.map((event) => (
                            <div
                              className="district-event-item"
                              key={event.id}
                            >
                              <div>
                                <strong>{event.type}</strong>
                                <p>{event.message}</p>
                              </div>

                              <span>{formatTime(event.timestamp)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </section>

          {/* Historical Analytics */}
          <section className="history-section">
            <h2 className="section-title">
              Historical City Analytics
            </h2>

            {history.length === 0 ? (
              <p className="empty-events">
                Waiting for historical data...
              </p>
            ) : (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={history}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#334155"
                    />

                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={formatTime}
                      stroke="#94a3b8"
                    />

                    <YAxis stroke="#94a3b8" />

                    <Tooltip
                      contentStyle={{
                        background: '#151f32',
                        border: '1px solid #25334b',
                        borderRadius: '8px',
                      }}
                      labelFormatter={formatTime}
                    />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="avgTraffic"
                      name="Traffic"
                      stroke="#ef4444"
                      strokeWidth={2}
                    />

                    <Line
                      type="monotone"
                      dataKey="avgPower"
                      name="Power"
                      stroke="#38bdf8"
                      strokeWidth={2}
                    />

                    <Line
                      type="monotone"
                      dataKey="avgPollution"
                      name="Pollution"
                      stroke="#eab308"
                      strokeWidth={2}
                    />

                    <Line
                      type="monotone"
                      dataKey="happiness"
                      name="Happiness"
                      stroke="#4ade80"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Global Event Log */}
          <section className="event-log">
            <h2 className="section-title">Live Event Log</h2>

            {events.length === 0 ? (
              <p className="empty-events">
                No events recorded yet.
              </p>
            ) : (
              <div className="event-list">
                {events.map((event) => (
                  <div className="event-item" key={event.id}>
                    <div>
                      <strong>{event.type.replace('_', ' ')}</strong>
                      <p>{event.message || event.type}</p>
                    </div>

                    <span>{formatTime(event.timestamp)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default App
