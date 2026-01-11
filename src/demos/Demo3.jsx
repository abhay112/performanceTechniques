import { useState, useRef, useEffect } from 'react'

// Mock API that returns quickly
async function fetchData() {
  // Simulate fast API response (50ms)
  await new Promise(resolve => setTimeout(resolve, 50))
  return Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    value: Math.random() * 1000,
    category: ['A', 'B', 'C'][i % 3]
  }))
}

// Heavy processing after API response blocks UI
function BadApiProcessing() {
  const [isLoading, setIsLoading] = useState(false)
  const [processedData, setProcessedData] = useState(null)
  const [apiTime, setApiTime] = useState(null)
  const [processTime, setProcessTime] = useState(null)
  
  const handleFetch = async () => {
    setIsLoading(true)
    setProcessedData(null)
    
    // Fast API call
    const apiStart = performance.now()
    const rawData = await fetchData()
    const apiEnd = performance.now()
    setApiTime(apiEnd - apiStart)
    
    // Heavy processing blocks UI
    performance.mark('processing-start')
    const processStart = performance.now()
    
    // Simulate heavy processing (sorting, filtering, transforming)
    const sorted = [...rawData].sort((a, b) => b.value - a.value)
    const filtered = sorted.filter(item => item.value > 500)
    const transformed = filtered.map(item => ({
      ...item,
      displayValue: `$${item.value.toFixed(2)}`,
      highlighted: item.value > 800
    }))
    
    // More expensive operations (simulate grouping)
    transformed.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = []
      acc[item.category].push(item)
      return acc
    }, {})
    
    const processEnd = performance.now()
    performance.mark('processing-end')
    performance.measure('data-processing', 'processing-start', 'processing-end')
    
    setProcessTime(processEnd - processStart)
    setProcessedData(transformed)
    setIsLoading(false)
  }
  
  return (
    <div>
      <h3>Bad Implementation (Processing Blocks UI)</h3>
      <button 
        onClick={handleFetch}
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? 'Loading & Processing...' : 'Fetch & Process Data'}
      </button>
      
      <div className="metrics" style={{ marginTop: '1rem' }}>
        {apiTime && (
          <div className="metric-card">
            <div className="metric-label">API Time</div>
            <div className="metric-value success">{apiTime.toFixed(2)}ms</div>
          </div>
        )}
        {processTime && (
          <div className="metric-card">
            <div className="metric-label">Processing Time</div>
            <div className="metric-value danger">{processTime.toFixed(2)}ms</div>
          </div>
        )}
        {apiTime && processTime && (
          <div className="metric-card">
            <div className="metric-label">Total UI Time</div>
            <div className="metric-value danger">{(apiTime + processTime).toFixed(2)}ms</div>
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '2rem' }}>
        <p>Try clicking this button while processing:</p>
        <button onClick={() => alert('Button clicked!')}>
          Test UI Responsiveness
        </button>
        <p style={{ color: '#ff8888', fontSize: '0.9rem', marginTop: '1rem' }}>
          UI freezes during processing even though API was fast.
        </p>
      </div>

      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        background: '#2a1a1a', 
        borderRadius: '8px',
        border: '1px solid #ff4444'
      }}>
        <h4 style={{ color: '#ff8888', margin: '0 0 0.75rem 0', fontSize: '1rem' }}>
          How to Identify Main Thread Work in Performance Tab:
        </h4>
        <ol style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem', lineHeight: '1.8' }}>
          <li style={{ color: '#ffaa88', marginBottom: '0.5rem' }}>
            After recording, look for the <strong>"Main"</strong> track in the timeline
          </li>
          <li style={{ color: '#ffaa88', marginBottom: '0.5rem' }}>
            <strong>Yellow/orange bars</strong> on Main track = JavaScript execution on main thread
          </li>
          <li style={{ color: '#ffaa88', marginBottom: '0.5rem' }}>
            <strong>Long bars (&gt;50ms)</strong> = Long tasks that block the UI
          </li>
          <li style={{ color: '#ffaa88', marginBottom: '0.5rem' }}>
            Look for <strong>"data-processing"</strong> measure (from performance.measure)
          </li>
          <li style={{ color: '#ffaa88', marginBottom: '0.5rem' }}>
            <strong>CPU usage graph</strong> at top shows spikes during main thread work
          </li>
          <li style={{ color: '#ffaa88' }}>
            <strong>Summary panel</strong> shows "Scripting" time = main thread JavaScript
          </li>
        </ol>
        <div style={{ 
          marginTop: '1rem', 
          padding: '0.75rem', 
          background: '#1a0a0a',
          borderRadius: '6px',
          fontSize: '0.85rem',
          color: '#ff8888'
        }}>
          <strong>Key Insight:</strong> All JavaScript code in your React components runs on the main thread unless you use Web Workers.
        </div>
      </div>
      
      {processedData && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#3a1a1a', borderRadius: '8px' }}>
          <p>Processed {processedData.length} items</p>
          <div style={{ maxHeight: '200px', overflow: 'auto', marginTop: '0.5rem' }}>
            {processedData.slice(0, 10).map(item => (
              <div key={item.id} style={{ padding: '0.25rem', fontSize: '0.9rem' }}>
                {item.name}: {item.displayValue}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Progressive processing and Web Worker
function createProcessingWorker() {
  return `
    self.onmessage = function(e) {
      const { data } = e.data
      
      // Heavy processing
      const sorted = [...data].sort((a, b) => b.value - a.value)
      const filtered = sorted.filter(item => item.value > 500)
      const transformed = filtered.map(item => ({
        ...item,
        displayValue: '$' + item.value.toFixed(2),
        highlighted: item.value > 800
      }))
      
      const grouped = transformed.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = []
        acc[item.category].push(item)
        return acc
      }, {})
      
      self.postMessage({ processed: transformed, grouped })
    }
  `
}

function GoodApiProcessing() {
  const [isLoading, setIsLoading] = useState(false)
  const [processedData, setProcessedData] = useState(null)
  const [apiTime, setApiTime] = useState(null)
  const [processTime, setProcessTime] = useState(null)
  const workerRef = useRef(null)
  
  useEffect(() => {
    // Initialize worker
    const blob = new Blob([createProcessingWorker()], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    workerRef.current = new Worker(url)
    
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate()
        URL.revokeObjectURL(url)
      }
    }
  }, [])
  
  const handleFetch = async () => {
    setIsLoading(true)
    setProcessedData(null)
    
    // Fast API call
    const apiStart = performance.now()
    const rawData = await fetchData()
    const apiEnd = performance.now()
    setApiTime(apiEnd - apiStart)
    
    // Process in Web Worker
    const processStart = performance.now()
    
    if (workerRef.current) {
      workerRef.current.onmessage = (e) => {
        const processEnd = performance.now()
        setProcessTime(processEnd - processStart)
        setProcessedData(e.data.processed)
        setIsLoading(false)
      }
      
      workerRef.current.postMessage({ data: rawData })
    }
  }
  
  return (
    <div>
      <h3>Good Implementation (Web Worker Processing)</h3>
      <button 
        onClick={handleFetch}
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? 'Loading & Processing...' : 'Fetch & Process Data (Optimized)'}
      </button>
      
      <div className="metrics" style={{ marginTop: '1rem' }}>
        {apiTime && (
          <div className="metric-card">
            <div className="metric-label">API Time</div>
            <div className="metric-value success">{apiTime.toFixed(2)}ms</div>
          </div>
        )}
        {processTime && (
          <div className="metric-card">
            <div className="metric-label">Processing Time (Worker)</div>
            <div className="metric-value">{processTime.toFixed(2)}ms</div>
          </div>
        )}
        {apiTime && (
          <div className="metric-card">
            <div className="metric-label">Perceived UI Time</div>
            <div className="metric-value success">{apiTime.toFixed(2)}ms</div>
            <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.25rem' }}>
              (Processing happens off-thread)
            </div>
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '2rem' }}>
        <p>Try clicking this button while processing:</p>
        <button onClick={() => alert('Button clicked!')}>
          Test UI Responsiveness
        </button>
        <p style={{ color: '#88ff88', fontSize: '0.9rem', marginTop: '1rem' }}>
          UI stays responsive - processing happens in Web Worker.
        </p>
      </div>

      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        background: '#1a2a1a', 
        borderRadius: '8px',
        border: '1px solid #44ff44'
      }}>
        <h4 style={{ color: '#88ff88', margin: '0 0 0.75rem 0', fontSize: '1rem' }}>
          How to Identify Web Worker Work in Performance Tab:
        </h4>
        <ol style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem', lineHeight: '1.8' }}>
          <li style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
            Look for <strong>"Worker"</strong> or <strong>"Thread pool"</strong> track <strong>below Main track</strong>
            - This is where heavy processing happens (sorting, filtering, mapping)
          </li>
          <li style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
            <strong>Main track has small yellow bars</strong> (state updates, React renders, onmessage callback)
            - These are fast (&lt;50ms), NOT the heavy computation
          </li>
          <li style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
            <strong>Compare with Bad version:</strong> Bad = one long yellow bar on Main (heavy processing),
            Good = heavy processing in Worker track, Main has only small bars
          </li>
          <li style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
            <strong>Summary panel</strong> shows most "Scripting" time in Worker thread, not Main
          </li>
          <li style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
            UI can respond to clicks because heavy work is in Worker, not Main thread
          </li>
          <li style={{ color: '#88ff88' }}>
            Messages between Main and Worker show as <strong>"Messaging"</strong> in summary
          </li>
        </ol>
        <div style={{ 
          marginTop: '1rem', 
          padding: '0.75rem', 
          background: '#0a2a0a',
          borderRadius: '6px',
          fontSize: '0.85rem',
          color: '#88ff88'
        }}>
          <strong>Key Insight:</strong> Web Workers run in separate threads. 
          You'll see a Worker track below Main - that's where the heavy processing happens.
          Small yellow bars on Main are just state updates/renders (fast), not the heavy computation!
        </div>
        <div style={{ 
          marginTop: '0.75rem', 
          padding: '0.75rem', 
          background: '#1a3a1a',
          borderRadius: '6px',
          fontSize: '0.85rem',
          color: '#ffaa88',
          border: '1px solid #44ff44'
        }}>
          <strong>Expected:</strong> Some Main thread activity is normal (React state updates, renders, onmessage callback).
          What matters is the HEAVY processing (sorting 10k items) happens in the Worker track, not Main!
        </div>
      </div>
      
      {processedData && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
          <p>Processed {processedData.length} items</p>
          <div style={{ maxHeight: '200px', overflow: 'auto', marginTop: '0.5rem' }}>
            {processedData.slice(0, 10).map(item => (
              <div key={item.id} style={{ padding: '0.25rem', fontSize: '0.9rem' }}>
                {item.name}: {item.displayValue}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Demo3() {
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 3: API Latency as Experienced by UI</h1>
        <p>Fast API but slow UI - optimize data processing to improve perceived performance</p>
      </div>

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
          <span>View</span>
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
          <h3></h3>
          <ul>
            <li>Open <strong>Chrome DevTools → Performance</strong> tab</li>
            <li><strong>Start recording</strong> (circle icon)</li>
            <li>Click "Fetch & Process Data" in Bad version</li>
            <li><strong>Stop recording</strong> - analyze the timeline</li>
            <li><strong>Identify Main Thread:</strong> Look for the "Main" track (yellow bar shows main thread work)</li>
            <li><strong>Long Task:</strong> Any task &gt;50ms on Main track = blocks UI</li>
            <li>Switch to Good version and repeat - processing runs in Web Worker (separate thread)</li>
            <li><strong>Compare:</strong> Bad = long yellow bar on Main (heavy processing), 
              Good = Worker track below Main shows heavy processing, Main has only small bars (state updates)</li>
          </ul>
        </div>
      </div>

      <div className="toggle-container">
        <span className="toggle-label">Show:</span>
        <div className="toggle-buttons">
          <button 
            className={`toggle-btn danger ${version === 'bad' ? 'active' : ''}`}
            onClick={() => setVersion('bad')}
          >
            Bad (Processing Blocks)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
            Good (Web Worker)
          </button>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' && <BadApiProcessing />}
        {version === 'good' && <GoodApiProcessing />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4>Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Fast API but slow UI due to client-side processing on main thread</li>
            <li><strong>Measurement</strong>: Use Performance tab to see Main thread activity</li>
            <li><strong>Main Thread Identification:</strong>
              <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
                <li>Look for "Main" track in Performance tab timeline</li>
                <li>Yellow/orange bars = JavaScript execution on main thread</li>
                <li>Long bars (&gt;50ms) = blocking long tasks</li>
                <li>Summary panel "Scripting" time = main thread work</li>
              </ul>
            </li>
            <li><strong>Solution</strong>: Move heavy processing to Web Workers (separate thread)</li>
            <li><strong>Web Workers:</strong> 
              <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
                <li>Show up as "Worker" or "Thread pool" track below Main track</li>
                <li>Heavy processing happens in Worker track, not Main</li>
                <li>Main thread still has small bars (state updates, renders) but these are fast</li>
                <li>Compare: Bad = long bar on Main, Good = long bar in Worker track</li>
              </ul>
            </li>
            <li>Consider progressive rendering - show data as it arrives</li>
            <li>Optimize data transformations - sometimes backend processing is better</li>
          </ul>

          <div style={{ 
            marginTop: '1.5rem', 
            padding: '1rem', 
            background: '#1a1a1a', 
            borderRadius: '8px',
            border: '1px solid #3a3a3a'
          }}>
            <h5 style={{ margin: '0 0 0.75rem 0' }}>Performance Tab Visual Guide:</h5>
            <div style={{ fontSize: '0.85rem', lineHeight: '1.8', fontFamily: 'monospace' }}>
              <div style={{ marginBottom: '0.5rem' }}>
                <span style={{ color: '#ffaa44' }}>Main Track</span>: 
                <span style={{ color: '#888', marginLeft: '0.5rem' }}>All your React code runs here</span>
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <span style={{ color: '#44ff44' }}>Worker Track</span>: 
                <span style={{ color: '#888', marginLeft: '0.5rem' }}>Web Workers run here (separate thread)</span>
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <span style={{ color: '#ff4444' }}>Long Task (&gt;50ms)</span>: 
                <span style={{ color: '#888', marginLeft: '0.5rem' }}>Blocks main thread, freezes UI</span>
              </div>
              <div>
                <span style={{ color: '#646cff' }}>CPU Graph</span>: 
                <span style={{ color: '#888', marginLeft: '0.5rem' }}>Spikes show heavy computation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Demo3

