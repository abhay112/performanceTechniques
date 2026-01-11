import { useState } from 'react'

// Heavy computation blocks main thread
function BadHeavyComputation() {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const handleHeavyWork = () => {
    setIsLoading(true)
    

    let sum = 0
    for (let i = 0; i < 100000000; i++) {
      sum += i
    }
    
    setResult(sum)
    setIsLoading(false)
  }
  
  return (
    <div>
      <h3>Bad Implementation (Blocks UI)</h3>
      <button 
        onClick={handleHeavyWork} 
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? 'Processing...' : 'Run Heavy Computation'}
      </button>
      
      <div style={{ marginTop: '2rem' }}>
        <p>Try clicking this button while computation runs:</p>
        <button onClick={() => alert('Button clicked!')}>
          Test UI Responsiveness
        </button>
        <p style={{ color: '#ff8888', fontSize: '0.9rem', marginTop: '1rem' }}>
          This button won't respond during computation - UI is frozen.
        </p>
      </div>
      
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#3a1a1a', borderRadius: '8px' }}>
          <p>Result: {result}</p>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#2a1a1a', borderRadius: '8px' }}>
        <p style={{ color: '#ff8888', fontSize: '0.9rem' }}>
          Open Chrome DevTools Performance tab, record, click button, and see the long task blocking the main thread.
        </p>
      </div>
    </div>
  )
}

// Chunked computation using setTimeout
function GoodHeavyComputation() {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  
  const handleHeavyWorkChunked = () => {
    setIsLoading(true)
    setProgress(0)
    
    let sum = 0
    const chunkSize = 1000000
    const total = 100000000
    let current = 0
    
    const processChunk = () => {
      const end = Math.min(current + chunkSize, total)
      
      for (let i = current; i < end; i++) {
        sum += i
      }
      
      current = end
      setProgress(Math.round((current / total) * 100))
      
      if (current < total) {
        setTimeout(processChunk, 0)
      } else {
        setResult(sum)
        setIsLoading(false)
        setProgress(100)
      }
    }
    
    processChunk()
  }
  
  return (
    <div>
      <h3>Good Implementation (Chunked)</h3>
      <button 
        onClick={handleHeavyWorkChunked}
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? `Processing... ${progress}%` : 'Run Heavy Computation (Chunked)'}
      </button>
      
      {isLoading && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ 
            width: '100%', 
            height: '20px', 
            background: '#3a3a3a', 
            borderRadius: '10px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              background: '#44ff44',
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      )}
      
      <div style={{ marginTop: '2rem' }}>
        <p>Try clicking this button while computation runs:</p>
        <button onClick={() => alert('Button clicked!')}>
          Test UI Responsiveness
        </button>
        <p style={{ color: '#88ff88', fontSize: '0.9rem', marginTop: '1rem' }}>
          This button responds immediately - UI stays responsive.
        </p>
      </div>
      
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
          <p>Result: {result}</p>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a2a1a', borderRadius: '8px' }}>
        <p style={{ color: '#88ff88', fontSize: '0.9rem' }}>
          Performance tab shows work is broken into smaller tasks, main thread can respond to user input.
        </p>
      </div>
    </div>
  )
}

function createWorkerScript() {
  return `
    self.onmessage = function(e) {
      const { start, end } = e.data
      let sum = 0
      for (let i = start; i < end; i++) {
        sum += i
      }
      self.postMessage({ sum, start, end })
    }
  `
}

function WebWorkerComputation() {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [worker] = useState(() => {
    const blob = new Blob([createWorkerScript()], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    return new Worker(url)
  })
  
  const handleHeavyWorkWorker = () => {
    setIsLoading(true)
    
    worker.onmessage = (e) => {
      setResult(e.data.sum)
      setIsLoading(false)
    }
    
    worker.postMessage({ start: 0, end: 100000000 })
  }
  
  return (
    <div>
      <h3>Best Implementation (Web Worker)</h3>
      <button 
        onClick={handleHeavyWorkWorker}
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? 'Processing in Web Worker...' : 'Run Heavy Computation (Web Worker)'}
      </button>
      
      <div style={{ marginTop: '2rem' }}>
        <p>Try clicking this button while computation runs:</p>
        <button onClick={() => alert('Button clicked!')}>
          Test UI Responsiveness
        </button>
        <p style={{ color: '#88ff88', fontSize: '0.9rem', marginTop: '1rem' }}>
          Perfect responsiveness - computation runs in separate thread.
        </p>
      </div>
      
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
          <p>Result: {result}</p>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a2a1a', borderRadius: '8px' }}>
        <p style={{ color: '#88ff88', fontSize: '0.9rem' }}>
          Web Workers run in separate thread - zero main thread blocking.
        </p>
      </div>
    </div>
  )
}

function Demo2() {
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 2: Main Thread Blocking</h1>
        <p>Demonstrate how heavy computations block the UI and solutions using chunking and Web Workers</p>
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
            <li>Open Chrome DevTools Performance tab</li>
            <li>Start recording</li>
            <li>Click "Run Heavy Computation" and try clicking other buttons</li>
            <li>Stop recording - see the long task blocking main thread</li>
            <li>Switch to "Chunked" version - notice UI stays responsive</li>
            <li>Try Web Worker version - completely non-blocking</li>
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
            Bad (Blocking)
          </button>
          <button 
            className={`toggle-btn success ${version === 'chunked' ? 'active' : ''}`}
            onClick={() => setVersion('chunked')}
          >
            Good (Chunked)
          </button>
          <button 
            className={`toggle-btn success ${version === 'worker' ? 'active' : ''}`}
            onClick={() => setVersion('worker')}
          >
            Best (Web Worker)
          </button>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' && <BadHeavyComputation />}
        {version === 'chunked' && <GoodHeavyComputation />}
        {version === 'worker' && <WebWorkerComputation />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4>Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Long-running JavaScript blocks the main thread, freezing UI</li>
            <li><strong>Solution 1 (Chunking)</strong>: Break work into chunks using setTimeout/requestIdleCallback</li>
            <li><strong>Solution 2 (Web Workers)</strong>: Move heavy computation to separate thread</li>
            <li>Use Performance tab to identify long tasks (&gt;50ms)</li>
            <li>Consider Web Workers for CPU-intensive tasks (image processing, data parsing, etc.)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Demo2
