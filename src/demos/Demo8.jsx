import { useState, useEffect, useRef } from 'react'

// Memory monitor component
function MemoryMonitor() {
  const [memoryInfo, setMemoryInfo] = useState(null)
  
  useEffect(() => {
    const updateMemory = () => {
      if (performance.memory) {
        setMemoryInfo({
          used: (performance.memory.usedJSHeapSize / 1048576).toFixed(2),
          total: (performance.memory.totalJSHeapSize / 1048576).toFixed(2),
          limit: (performance.memory.jsHeapSizeLimit / 1048576).toFixed(2)
        })
      }
    }
    
    updateMemory()
    const interval = setInterval(updateMemory, 1000)
    
    return () => clearInterval(interval)
  }, [])
  
  if (!memoryInfo) {
    return (
      <div style={{ padding: '1rem', background: '#2a2a2a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p style={{ color: '#888', fontSize: '0.9rem' }}>
          Memory info not available. Use Chrome DevTools Memory tab instead.
        </p>
      </div>
    )
  }
  
  const usagePercent = ((memoryInfo.used / memoryInfo.limit) * 100).toFixed(1)
  
  return (
    <div style={{ padding: '1rem', background: '#2a2a2a', borderRadius: '8px', marginBottom: '1rem' }}>
      <h4 style={{ marginTop: 0, marginBottom: '0.75rem' }}>Memory Usage (Live)</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '0.75rem' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.25rem' }}>Used</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#646cff' }}>
            {memoryInfo.used} MB
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.25rem' }}>Total</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#88ff88' }}>
            {memoryInfo.total} MB
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.25rem' }}>Limit</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ffaa44' }}>
            {memoryInfo.limit} MB
          </div>
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.25rem' }}>Usage: {usagePercent}%</div>
        <div style={{ 
          width: '100%', 
          height: '20px', 
          background: '#1a1a1a', 
          borderRadius: '10px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${usagePercent}%`,
            height: '100%',
            background: usagePercent > 80 ? '#ff4444' : usagePercent > 60 ? '#ffaa44' : '#44ff44',
            transition: 'width 0.3s'
          }} />
        </div>
      </div>
      <div style={{ 
        marginTop: '0.75rem', 
        padding: '0.75rem', 
        background: '#1a1a1a', 
        borderRadius: '6px',
        border: '1px solid #3a3a3a'
      }}>
        <p style={{ fontSize: '0.75rem', color: '#ffaa44', marginTop: 0, marginBottom: '0.5rem', fontWeight: 'bold' }}>
          ⚠️ Why the Mismatch with Chrome DevTools?
        </p>
        <ul style={{ fontSize: '0.7rem', color: '#aaa', margin: 0, paddingLeft: '1.2rem', lineHeight: '1.6' }}>
          <li><strong>performance.memory</strong> shows only <strong>usedJSHeapSize</strong> (currently active objects)</li>
          <li><strong>Chrome DevTools</strong> shows <strong>total allocated heap</strong> (includes free space, fragmentation, internal structures)</li>
          <li>DevTools is more accurate for leak detection - it includes all memory overhead</li>
          <li>The difference (15.6 MB vs 12.65 MB) is normal - it's the "overhead" of the JavaScript engine</li>
          <li><strong>For leak detection:</strong> Always use Chrome DevTools Memory tab, not performance.memory</li>
        </ul>
      </div>
    </div>
  )
}

// ========== LEAK 1: Event Listeners Not Cleaned Up ==========
function BadEventListeners() {
  const [count, setCount] = useState(0)
  const [listeners, setListeners] = useState(0)
  
  useEffect(() => {
    // LEAK: Event listener added but never removed
    const handleClick = () => {
      setCount(c => c + 1)
    }
    
    window.addEventListener('click', handleClick)
    setListeners(prev => prev + 1)
    
    // Missing cleanup - listener stays in memory even after component unmounts
  }, [])
  
  return (
    <div>
      <h3>Bad: Event Listeners Leak</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        Event listener added but never removed. Check Memory tab - listeners accumulate on each mount.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Click anywhere on the page: {count}</p>
        <p>Listeners added: {listeners}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: Each time component mounts, a new listener is added. Old ones never removed.
        </p>
      </div>
    </div>
  )
}

function GoodEventListeners() {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    const handleClick = () => {
      setCount(c => c + 1)
    }
    
    window.addEventListener('click', handleClick)
    
    // FIX: Cleanup function removes listener
    return () => {
      window.removeEventListener('click', handleClick)
    }
  }, [])
  
  return (
    <div>
      <h3>Good: Event Listeners Cleaned Up</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        Event listener properly removed in cleanup function.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Click anywhere on the page: {count}</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: Cleanup function removes listener when component unmounts.
        </p>
      </div>
    </div>
  )
}

// ========== LEAK 2: setTimeout Not Cleared ==========
function BadSetTimeout() {
  const [count, setCount] = useState(0)
  const [pendingTimeouts, setPendingTimeouts] = useState(0)
  const [messages, setMessages] = useState([])
  
  const triggerDelayedAction = () => {
    // LEAK: setTimeout created but never cleared
    // If component unmounts before timeout fires, it still holds references
    setTimeout(() => {
      setCount(c => c + 1)
      setMessages(prev => [...prev, `Delayed action ${Date.now()}`])
    }, 5000) // 5 second delay
    
    setPendingTimeouts(prev => prev + 1)
  }
  
  const triggerMultipleTimeouts = () => {
    // LEAK: Multiple timeouts created, none tracked or cleared
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        setCount(c => c + 1)
        setMessages(prev => [...prev, `Timeout ${i} fired`])
      }, 3000 + (i * 100))
    }
    setPendingTimeouts(prev => prev + 10)
  }
  
  return (
    <div>
      <h3>Bad: setTimeout Not Cleared</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        setTimeout callbacks not cleared. If component unmounts, timeouts still fire and hold references.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button onClick={triggerDelayedAction}>
            Trigger Delayed Action (5s)
          </button>
          <button onClick={triggerMultipleTimeouts}>
            Trigger 10 Timeouts
          </button>
        </div>
        <p>Count: {count}</p>
        <p>Pending timeouts created: {pendingTimeouts}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: If you unmount this component before timeouts fire, they still execute and try to update state.
        </p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          This causes memory leaks and React warnings about updating unmounted components.
        </p>
        <div style={{ marginTop: '1rem', maxHeight: '150px', overflow: 'auto' }}>
          <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>Messages:</p>
          {messages.slice(-5).map((msg, i) => (
            <div key={i} style={{ fontSize: '0.8rem', color: '#aaa' }}>{msg}</div>
          ))}
        </div>
      </div>
    </div>
  )
}

function GoodSetTimeout() {
  const [count, setCount] = useState(0)
  const [pendingTimeouts, setPendingTimeouts] = useState(0)
  const [messages, setMessages] = useState([])
  const timeoutRefs = useRef([])
  
  const triggerDelayedAction = () => {
    // FIX: Store timeout ID and clear it on unmount
    const timeoutId = setTimeout(() => {
      setCount(c => c + 1)
      setMessages(prev => [...prev, `Delayed action ${Date.now()}`])
      // Remove from refs when timeout fires
      timeoutRefs.current = timeoutRefs.current.filter(id => id !== timeoutId)
    }, 5000)
    
    timeoutRefs.current.push(timeoutId)
    setPendingTimeouts(prev => prev + 1)
  }
  
  const triggerMultipleTimeouts = () => {
    // FIX: Track all timeout IDs
    const newTimeouts = []
    for (let i = 0; i < 10; i++) {
      const timeoutId = setTimeout(() => {
        setCount(c => c + 1)
        setMessages(prev => [...prev, `Timeout ${i} fired`])
        timeoutRefs.current = timeoutRefs.current.filter(id => id !== timeoutId)
      }, 3000 + (i * 100))
      newTimeouts.push(timeoutId)
    }
    timeoutRefs.current = [...timeoutRefs.current, ...newTimeouts]
    setPendingTimeouts(prev => prev + 10)
  }
  
  // FIX: Clear all timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(timeoutId => {
        clearTimeout(timeoutId)
      })
      timeoutRefs.current = []
    }
  }, [])
  
  return (
    <div>
      <h3>Good: setTimeout Properly Cleared</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        All setTimeout callbacks are tracked and cleared when component unmounts.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button onClick={triggerDelayedAction}>
            Trigger Delayed Action (5s)
          </button>
          <button onClick={triggerMultipleTimeouts}>
            Trigger 10 Timeouts
          </button>
        </div>
        <p>Count: {count}</p>
        <p>Pending timeouts created: {pendingTimeouts}</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: All timeout IDs stored in ref, cleared in useEffect cleanup.
        </p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          If component unmounts, all pending timeouts are cancelled, preventing memory leaks.
        </p>
        <div style={{ marginTop: '1rem', maxHeight: '150px', overflow: 'auto' }}>
          <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>Messages:</p>
          {messages.slice(-5).map((msg, i) => (
            <div key={i} style={{ fontSize: '0.8rem', color: '#aaa' }}>{msg}</div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ========== LEAK 3: Timers Not Cleared ==========
function BadTimers() {
  const [time, setTime] = useState(0)
  const [timers, setTimers] = useState(0)
  
  useEffect(() => {
    // LEAK: Interval never cleared
    const interval = setInterval(() => {
      setTime(t => t + 1)
    }, 1000)
    
    setTimers(prev => prev + 1)
    
    // Missing cleanup - interval keeps running even after unmount
  }, [])
  
  return (
    <div>
      <h3>Bad: Timers Leak</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        setInterval never cleared. Timer keeps running and holding references.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Timer running: {time} seconds</p>
        <p>Timers created: {timers}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: Timer continues after component unmounts, holding closure references.
        </p>
      </div>
    </div>
  )
}

function GoodTimers() {
  const [time, setTime] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(t => t + 1)
    }, 1000)
    
    // FIX: Clear interval in cleanup
    return () => {
      clearInterval(interval)
    }
  }, [])
  
  return (
    <div>
      <h3>Good: Timers Cleared</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        Interval properly cleared when component unmounts.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Timer running: {time} seconds</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: clearInterval in cleanup prevents memory leak.
        </p>
      </div>
    </div>
  )
}

// ========== LEAK 4: Closures Holding Large Data ==========
function BadClosures() {
  const [items, setItems] = useState([])
  const [count, setCount] = useState(0)
  
  const addLargeData = () => {
    // Create large array
    const largeArray = new Array(100000).fill(0).map((_, i) => ({
      id: i,
      data: `Item ${i} with some data ${Math.random()}`,
      timestamp: Date.now()
    }))
    
    setItems(largeArray)
    
    // LEAK: Closure holds reference to large array
    setTimeout(() => {
      // This closure captures 'largeArray' even though we don't need it
      setCount(c => c + 1)
      console.log('Count updated, but largeArray still in memory')
    }, 5000)
  }
  
  return (
    <div>
      <h3>Bad: Closure Holding Large Data</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        Closure captures large array unnecessarily, preventing garbage collection.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <button onClick={addLargeData} style={{ marginBottom: '1rem' }}>
          Add Large Data (100k items)
        </button>
        <p>Items in state: {items.length}</p>
        <p>Count: {count}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: setTimeout closure holds reference to largeArray, preventing GC.
        </p>
      </div>
    </div>
  )
}

function GoodClosures() {
  const [items, setItems] = useState([])
  const [count, setCount] = useState(0)
  
  const addLargeData = () => {
    const largeArray = new Array(100000).fill(0).map((_, i) => ({
      id: i,
      data: `Item ${i} with some data ${Math.random()}`,
      timestamp: Date.now()
    }))
    
    setItems(largeArray)
    
    // FIX: Don't capture largeArray in closure
    setTimeout(() => {
      setCount(c => c + 1)
      // largeArray not referenced here - can be garbage collected
    }, 5000)
  }
  
  return (
    <div>
      <h3>Good: No Unnecessary Closures</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        Closure doesn't capture large data unnecessarily.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <button onClick={addLargeData} style={{ marginBottom: '1rem' }}>
          Add Large Data (100k items)
        </button>
        <p>Items in state: {items.length}</p>
        <p>Count: {count}</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: Closure doesn't reference largeArray, allowing GC to free memory.
        </p>
      </div>
    </div>
  )
}

// ========== LEAK 5: DOM References Not Released ==========
function BadDOMReferences() {
  const [elements, setElements] = useState([])
  const elementsRef = useRef([])
  
  const createElements = () => {
    const newElements = []
    for (let i = 0; i < 1000; i++) {
      const div = document.createElement('div')
      div.textContent = `Element ${i}`
      div.style.padding = '10px'
      div.style.margin = '5px'
      div.style.background = '#3a3a3a'
      document.body.appendChild(div)
      newElements.push(div)
    }
    elementsRef.current = [...elementsRef.current, ...newElements]
    setElements(prev => [...prev, ...newElements])
  }
  
  const clearElements = () => {
    // LEAK: Elements removed from DOM but references kept
    elementsRef.current.forEach(el => {
      if (el.parentNode) {
        el.parentNode.removeChild(el)
      }
    })
    // But references still in elementsRef.current and state!
    setElements([])
  }
  
  return (
    <div>
      <h3>Bad: DOM References Not Released</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        DOM elements removed but references kept, preventing garbage collection.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <button onClick={createElements}>Create 1000 DOM Elements</button>
          <button onClick={clearElements}>Clear Elements</button>
        </div>
        <p>Elements created: {elements.length}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: After clearing, references still exist in refs and state, preventing GC.
        </p>
      </div>
    </div>
  )
}

function GoodDOMReferences() {
  const [elements, setElements] = useState([])
  const elementsRef = useRef([])
  
  const createElements = () => {
    const newElements = []
    for (let i = 0; i < 1000; i++) {
      const div = document.createElement('div')
      div.textContent = `Element ${i}`
      div.style.padding = '10px'
      div.style.margin = '5px'
      div.style.background = '#3a3a3a'
      document.body.appendChild(div)
      newElements.push(div)
    }
    elementsRef.current = [...elementsRef.current, ...newElements]
    setElements(prev => [...prev, ...newElements])
  }
  
  const clearElements = () => {
    // FIX: Remove elements AND clear references
    elementsRef.current.forEach(el => {
      if (el.parentNode) {
        el.parentNode.removeChild(el)
      }
    })
    // Clear references to allow GC
    elementsRef.current = []
    setElements([])
  }
  
  return (
    <div>
      <h3>Good: DOM References Released</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        DOM elements removed and references cleared.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <button onClick={createElements}>Create 1000 DOM Elements</button>
          <button onClick={clearElements}>Clear Elements</button>
        </div>
        <p>Elements created: {elements.length}</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: References cleared, allowing garbage collector to free memory.
        </p>
      </div>
    </div>
  )
}

// ========== LEAK 6: Subscription Not Unsubscribed ==========
function BadSubscriptions() {
  const [messages, setMessages] = useState([])
  const [subscriptions, setSubscriptions] = useState(0)
  
  useEffect(() => {
    // Simulate event emitter or subscription
    class EventEmitter {
      constructor() {
        this.listeners = []
      }
      subscribe(callback) {
        this.listeners.push(callback)
        return () => {
          const index = this.listeners.indexOf(callback)
          if (index > -1) {
            this.listeners.splice(index, 1)
          }
        }
      }
      emit(data) {
        this.listeners.forEach(cb => cb(data))
      }
    }
    
    const emitter = new EventEmitter()
    
    // LEAK: Subscription never unsubscribed
    emitter.subscribe((message) => {
      setMessages(prev => [...prev, message])
    })
    
    setSubscriptions(prev => prev + 1)
    
    // Simulate periodic messages
    const interval = setInterval(() => {
      emitter.emit(`Message ${Date.now()}`)
    }, 2000)
    
    // Missing cleanup
  }, [])
  
  return (
    <div>
      <h3>Bad: Subscriptions Not Unsubscribed</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        Subscription never unsubscribed, keeping component in memory.
      </p>
      <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Messages received: {messages.length}</p>
        <p>Subscriptions: {subscriptions}</p>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginTop: '0.5rem' }}>
          Problem: Subscription and interval continue after unmount, holding references.
        </p>
      </div>
    </div>
  )
}

function GoodSubscriptions() {
  const [messages, setMessages] = useState([])
  
  useEffect(() => {
    class EventEmitter {
      constructor() {
        this.listeners = []
      }
      subscribe(callback) { 
        this.listeners.push(callback)
        return () => {
          const index = this.listeners.indexOf(callback)
          if (index > -1) {
            this.listeners.splice(index, 1)
          }
        }
      }
      emit(data) {
        this.listeners.forEach(cb => cb(data))
      }
    }
    
    const emitter = new EventEmitter()
    
    // FIX: Store unsubscribe function
    const unsubscribe = emitter.subscribe((message) => {
      setMessages(prev => [...prev, message])
    })
    
    const interval = setInterval(() => {
      emitter.emit(`Message ${Date.now()}`)
    }, 2000)
    
    // Cleanup: Unsubscribe and clear interval
    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])
  
  return (
    <div>
      <h3>Good: Subscriptions Unsubscribed</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        Subscription properly unsubscribed in cleanup.
      </p>
      <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginBottom: '1rem' }}>
        <p>Messages received: {messages.length}</p>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginTop: '0.5rem' }}>
          Solution: Unsubscribe and clear interval in cleanup function.
        </p>
      </div>
    </div>
  )
}

// ========== MAIN DEMO COMPONENT ==========
function Demo8() {
  const [leakType, setLeakType] = useState('setTimeout')
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  const leakTypes = [
    { id: 'setTimeout', label: 'setTimeout', bad: BadSetTimeout, good: GoodSetTimeout },
    { id: 'events', label: 'Event Listeners', bad: BadEventListeners, good: GoodEventListeners },
    { id: 'timers', label: 'setInterval', bad: BadTimers, good: GoodTimers },
    { id: 'closures', label: 'Closures', bad: BadClosures, good: GoodClosures },
    { id: 'dom', label: 'DOM References', bad: BadDOMReferences, good: GoodDOMReferences },
    { id: 'subscriptions', label: 'Subscriptions', bad: BadSubscriptions, good: GoodSubscriptions },
  ]
  
  const currentLeak = leakTypes.find(lt => lt.id === leakType)
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 8: Memory Management & Leaks</h1>
        <p>Learn how to detect and fix memory leaks using Chrome DevTools Memory tab</p>
      </div>

      <MemoryMonitor />

      <div className="instructions">
        <button
          onClick={() => setIsInstructionsExpanded(!isInstructionsExpanded)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            background: '#2a2a2a',
            border: '1px solid #3a3a3a',
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '500',
            width: '100%',
            justifyContent: 'space-between',
            transition: 'background 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#3a3a3a'}
          onMouseLeave={(e) => e.target.style.background = '#2a2a2a'}
        >
          <span>📖 How to Use Chrome DevTools Memory Tab</span>
          <span
            style={{
              transform: isInstructionsExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s ease',
              display: 'inline-block'
            }}
          >
            ▼
          </span>
        </button>
        <div
          style={{
            maxHeight: isInstructionsExpanded ? '2000px' : '0',
            overflow: 'hidden',
            transition: 'max-height 0.3s ease, padding 0.3s ease',
            paddingTop: isInstructionsExpanded ? '1rem' : '0'
          }}
        >
          <h3 style={{ marginTop: 0 }}>Using Chrome DevTools Memory Tab</h3>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <h4>1. Heap Snapshots (Best for Finding Leaks)</h4>
            <ol style={{ lineHeight: '1.8' }}>
              <li>Open Chrome DevTools (F12) → <strong>Memory</strong> tab</li>
              <li>Select <strong>"Heap snapshot"</strong> profiling type</li>
              <li>Take a snapshot before the action (baseline)</li>
              <li>Perform the action that might cause a leak (e.g., mount/unmount component multiple times)</li>
              <li>Take another snapshot after the action</li>
              <li>Compare snapshots: <strong>Comparison</strong> view shows what grew</li>
              <li>Look for:
                <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
                  <li><strong>Detached DOM trees</strong> - DOM nodes removed but still referenced</li>
                  <li><strong>Event listeners</strong> - Accumulating listeners</li>
                  <li><strong>Closure</strong> - Functions holding large data</li>
                  <li><strong>Array/Object growth</strong> - Data structures growing unbounded</li>
                </ul>
              </li>
            </ol>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4>2. Allocation Timeline (Best for Real-time Monitoring)</h4>
            <ol style={{ lineHeight: '1.8' }}>
              <li>Select <strong>"Allocation instrumentation on timeline"</strong></li>
              <li>Click <strong>Start</strong> to begin recording</li>
              <li>Interact with your app (perform actions that might leak)</li>
              <li>Click <strong>Stop</strong></li>
              <li>Blue bars = memory allocations</li>
              <li>Gray bars = memory freed (garbage collected)</li>
              <li><strong>Red flag:</strong> If blue bars keep growing without gray bars, you have a leak</li>
            </ol>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4>3. What to Look For</h4>
            <ul style={{ lineHeight: '1.8' }}>
              <li><strong>Memory growth over time</strong> - Heap size should stabilize, not grow indefinitely</li>
              <li><strong>Detached nodes</strong> - DOM elements removed from tree but still in memory</li>
              <li><strong>Event listener count</strong> - Should not increase with each interaction</li>
              <li><strong>Timer/Interval count</strong> - Should be cleared when components unmount</li>
              <li><strong>Closure references</strong> - Functions holding references to large objects</li>
            </ul>
          </div>

          <div style={{ 
            padding: '1rem', 
            background: '#1a2a2a', 
            borderRadius: '8px',
            marginTop: '1rem'
          }}>
            <h4 style={{ marginTop: 0 }}>Testing This Demo</h4>
            <ol style={{ lineHeight: '1.8' }}>
              <li>Open Memory tab in DevTools</li>
              <li>Take a baseline heap snapshot</li>
              <li>Switch between "Bad" and "Good" versions multiple times (mount/unmount)</li>
              <li>Take another snapshot</li>
              <li>Compare: Bad version should show memory growth, Good version should be stable</li>
              <li>Or use Allocation Timeline to see real-time memory allocation</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="toggle-container">
        <span className="toggle-label">Leak Type:</span>
        <div className="toggle-buttons" style={{ flexWrap: 'wrap' }}>
          {leakTypes.map(lt => (
            <button
              key={lt.id}
              className={`toggle-btn ${leakType === lt.id ? 'active' : ''}`}
              onClick={() => setLeakType(lt.id)}
              style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
            >
              {lt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="toggle-container">
        <span className="toggle-label">Show:</span>
        <div className="toggle-buttons">
          <button 
            className={`toggle-btn danger ${version === 'bad' ? 'active' : ''}`}
            onClick={() => setVersion('bad')}
          >
            Bad (Memory Leak)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
            Good (Fixed)
          </button>
        </div>
      </div>

      <div className="demo-content">
        {currentLeak && (
          version === 'bad' 
            ? <currentLeak.bad /> 
            : <currentLeak.good />
        )}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4>Key Takeaways</h4>
          <ul style={{ lineHeight: '1.8' }}>
            <li><strong>Always clean up:</strong> Event listeners, timers, subscriptions in useEffect cleanup</li>
            <li><strong>setTimeout/clearTimeout:</strong> Store timeout IDs and clear them on unmount</li>
            <li><strong>Avoid closures:</strong> Don't capture large objects in closures unnecessarily</li>
            <li><strong>Clear references:</strong> Set refs and state to null/empty when done with DOM elements</li>
            <li><strong>Use Memory tab:</strong> Heap snapshots and allocation timeline are your best friends</li>
            <li><strong>Test repeatedly:</strong> Mount/unmount components multiple times to catch leaks</li>
            <li><strong>Look for patterns:</strong> Memory should stabilize, not grow indefinitely</li>
            <li><strong>React StrictMode:</strong> Helps catch leaks by double-invoking effects in development</li>
          </ul>
        </div>

        <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#2a1a1a', borderRadius: '8px' }}>
          <h4>Common Memory Leak Patterns</h4>
          <ul style={{ lineHeight: '1.8' }}>
            <li><strong>setTimeout:</strong> Timeouts not cleared before component unmounts</li>
            <li><strong>Event Listeners:</strong> addEventListener without removeEventListener</li>
            <li><strong>Timers:</strong> setInterval/setTimeout without clearInterval/clearTimeout</li>
            <li><strong>Subscriptions:</strong> RxJS, event emitters, WebSocket connections not unsubscribed</li>
            <li><strong>Closures:</strong> Functions capturing large objects or DOM nodes</li>
            <li><strong>DOM References:</strong> Keeping references to removed DOM elements</li>
            <li><strong>Global Variables:</strong> Accumulating data in global scope</li>
            <li><strong>Third-party Libraries:</strong> Not calling cleanup/dispose methods</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Demo8
