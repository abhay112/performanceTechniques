import { useState, useCallback, memo } from 'react'

// Child re-renders on every parent state change
function BadChildComponent({ onClick }) {
  console.log('BadChildComponent rendered')
  
  return (
    <div style={{ padding: '1rem', background: '#3a1a1a', borderRadius: '8px', marginTop: '1rem' }}>
      <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Bad Child Component</p>
      <button onClick={onClick} style={{ marginTop: '0.5rem' }}>
        Click me
      </button>
    </div>
  )
}

// Child only re-renders when props change
const GoodChildComponent = memo(function GoodChildComponent({ onClick }) {
  console.log('GoodChildComponent rendered')
  
  return (
    <div style={{ padding: '1rem', background: '#1a3a1a', borderRadius: '8px', marginTop: '1rem' }}>
      <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Good Child Component</p>
      <button onClick={onClick} style={{ marginTop: '0.5rem' }}>
        Click me
      </button>
    </div>
  )
})

function BadParent() {
  const [count, setCount] = useState(0)
  const [otherState, setOtherState] = useState(0)
  
  // New function created on every render
  const handleClick = () => {
    console.log('Child clicked')
  }
  
  return (
    <div>
      <h3>Bad Implementation</h3>
      <p>Parent count: {count}</p>
      <p>Parent other state: {otherState}</p>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
        <button onClick={() => setCount(c => c + 1)}>Increment Count</button>
        <button onClick={() => setOtherState(s => s + 1)}>Change Other State</button>
      </div>
      <BadChildComponent onClick={handleClick} />
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#2a1a1a', borderRadius: '8px' }}>
        <p style={{ color: '#ff8888', fontSize: '0.9rem' }}>
          Problem: Click "Change Other State" and check console - BadChildComponent re-renders even though onClick didn't change.
        </p>
        <p style={{ color: '#ff8888', fontSize: '0.9rem', marginTop: '0.5rem' }}>
          The handleClick function is recreated on every render, causing unnecessary re-renders.
        </p>
      </div>
    </div>
  )
}

function GoodParent() {
  const [count, setCount] = useState(0)
  const [otherState, setOtherState] = useState(0)
  
  // useCallback memoizes the function
  const handleClick = useCallback(() => {
    console.log('Child clicked')
  }, [])
  
  return (
    <div>
      <h3>Good Implementation</h3>
      <p>Parent count: {count}</p>
      <p>Parent other state: {otherState}</p>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
        <button onClick={() => setCount(c => c + 1)}>Increment Count</button>
        <button onClick={() => setOtherState(s => s + 1)}>Change Other State</button>
      </div>
      <GoodChildComponent onClick={handleClick} />
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a2a1a', borderRadius: '8px' }}>
        <p style={{ color: '#88ff88', fontSize: '0.9rem' }}>
          Solution: Child uses React.memo and parent uses useCallback, so child only re-renders when necessary.
        </p>
        <p style={{ color: '#88ff88', fontSize: '0.9rem', marginTop: '0.5rem' }}>
          Check console - GoodChildComponent renders much less frequently.
        </p>
      </div>
    </div>
  )
}

function Demo1() {
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Unnecessary Re-renders</h1>
        <p>Show how React.memo and useCallback prevent unnecessary component re-renders</p>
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
        <ol style={{ lineHeight: '1.8' }}>
          <li>Open React DevTools Profiler tab and browser console</li>
          <li>Start recording in Profiler</li>
          <li>Bad Version:
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem', fontSize: '0.9rem' }}>
              <li>Click "Change Other State" button 3-5 times</li>
              <li>Watch console - see "BadChildComponent rendered" logged every time</li>
              <li>Stop recording</li>
              <li>In flamegraph: See BadChildComponent in every commit even though props didn't change</li>
            </ul>
          </li>
          <li>Good Version:
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem', fontSize: '0.9rem' }}>
              <li>Switch to Good version and start recording again</li>
              <li>Click "Change Other State" button 3-5 times</li>
              <li>Watch console - no "GoodChildComponent rendered" logs</li>
              <li>In flamegraph: GoodChildComponent is missing (skipped by React.memo)</li>
            </ul>
          </li>
        </ol>
        
        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: '#1a2a2a', 
          borderRadius: '8px'
        }}>
          <h4 style={{ marginTop: '0', marginBottom: '0.75rem' }}>What to Look for in Flamegraph:</h4>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.8' }}>
            <div style={{ marginBottom: '0.75rem' }}>
              <strong>Bad Version:</strong>
              <ul style={{ margin: '0.5rem 0 0 1.5rem', fontSize: '0.85rem' }}>
                <li>BadChildComponent appears in every commit</li>
                <li>Yellow/orange bars = components that rendered</li>
                <li>Wider bars = longer render time</li>
              </ul>
            </div>
            <div>
              <strong>Good Version:</strong>
              <ul style={{ margin: '0.5rem 0 0 1.5rem', fontSize: '0.85rem' }}>
                <li>GoodChildComponent is missing from commits (skipped)</li>
                <li>Only parent component renders</li>
                <li>Better performance = less work done</li>
              </ul>
            </div>
          </div>
        </div>
        </div>
      </div>

      <div className="toggle-container">
        <span className="toggle-label">Show:</span>
        <div className="toggle-buttons">
          <button 
            className={`toggle-btn danger ${version === 'bad' ? 'active' : ''}`}
            onClick={() => setVersion('bad')}
          >
            Bad (Unoptimized)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
            Good (Optimized)
          </button>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' ? <BadParent /> : <GoodParent />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4>Key Takeaways</h4>
          <ul>
            <li><strong>React.memo</strong>: Prevents component re-render if props haven't changed</li>
            <li><strong>useCallback</strong>: Memoizes functions so they don't create new references on every render</li>
            <li><strong>useMemo</strong>: Memoizes expensive computations (same principle)</li>
            <li>Use React Profiler to identify components that re-render unnecessarily</li>
            <li>Move state closer to where it's used to reduce re-render scope</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Demo1
