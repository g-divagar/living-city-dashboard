
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState(null)
  const [connected, setConnected] = useState(true)
  const [loading, setLoading] = useState(true)
  const [pendingActions, setPendingActions] = useState({})
const [messages, setMessages] = useState({})
const [highlightedDistrict, setHighlightedDistrict] = useState(null)
const [events, setEvents] = useState([])
const [currentTime, setCurrentTime] = useState(Date.now())
  useEffect(() => {
    const fetchCity = async () => {
      try {
        const response = await fetch('/api/city')

        if (!response.ok) {
          throw new Error('Server error')
        }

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
    useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('/api/events')

        if (!response.ok) {
          throw new Error('Failed to fetch events')
        }

        const data = await response.json()

        setEvents(data.reverse())
      } catch (error) {
        console.error('Event fetch error:', error)
      }
    }

    fetchEvents()

    const interval = setInterval(fetchEvents, 2000)

    return () => clearInterval(interval)
  }, [])
  useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(Date.now())
  }, 1000)

  return () => clearInterval(timer)
}, [])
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
  function getLevel(value) {
    if (value < 40) return 'low'
    if (value < 70) return 'medium'
    return 'high'
  }
function getEventDuration(startedAt) {
  let startTime

  if (typeof startedAt === 'number') {
    startTime = startedAt < 1000000000000
      ? startedAt * 1000
      : startedAt
  } else {
    startTime = new Date(startedAt).getTime()
  }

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

          <h2 className="section-title">District Overview</h2>

          <section className="district-grid">
            {city.districts.map((district) => (
              <div
               className={`district-card ${
  !district.powerOn ? 'power-off' : ''
} ${
  highlightedDistrict === district.id ? 'highlighted' : ''
}`}
                key={district.id}
              >
                <h2>{district.name}</h2>

                {!district.powerOn && (
                  <span className="power-warning">
                    POWER OFF
                  </span>
                )}

                {district.activeEvent && (
  <div className="event-warning">
    <strong>
      ⚠ {district.activeEvent.type.replace('_', ' ')}
    </strong>

    <p>
      Active for:{' '}
      {getEventDuration(district.activeEvent.startedAt)}
    </p>
  </div>
)}

                {['traffic', 'power', 'pollution'].map((metric) => (
                  <div className="metric" key={metric}>
                    <div className="metric-heading">
                      <span>{metric.toUpperCase()}</span>
                      <strong>{district[metric]}%</strong>
                    </div>

                    <div className="progress">
                      <div
                        className={`progress-fill ${getLevel(district[metric])}`}
                        style={{ width: `${district[metric]}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="district-actions">
  <button
    onClick={() => handleAction(district.id, 'add_bus')}
    disabled={pendingActions[district.id]}
  >
    Add Bus
  </button>

  <button
    onClick={() => handleAction(district.id, 'plant_trees')}
    disabled={pendingActions[district.id]}
  >
    Plant Trees
  </button>

  <button
    onClick={() => handleAction(district.id, 'toggle_power')}
    disabled={pendingActions[district.id]}
  >
    Toggle Power
  </button>
</div>

{messages[district.id] && (
  <p className="action-message">{messages[district.id]}</p>
)}
              </div>
            ))}
          </section>
                    <section className="event-log">
            <h2 className="section-title">Live Event Log</h2>

            {events.length === 0 ? (
              <p className="empty-events">No events recorded yet.</p>
            ) : (
              <div className="event-list">
                {events.map((event, index) => (
                  <div className="event-item" key={event.id || index}>
                    <div>
                      <strong>{event.type.replace('_', ' ')}</strong>
                      <p>{event.message || event.type}</p>
                    </div>

                    <span>
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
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
