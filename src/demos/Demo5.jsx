import { useState, useMemo, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

// Generate large dataset
function generateLargeDataset(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    description: `This is a detailed description for item number ${i} with lots of text content`,
    value: Math.random() * 1000,
    category: ['Category A', 'Category B', 'Category C', 'Category D'][i % 4],
    timestamp: new Date(Date.now() - Math.random() * 10000000000).toISOString()
  }))
}

// Render all items at once
function BadLargeList() {
  const items = useMemo(() => generateLargeDataset(10000), [])
  const [selectedId, setSelectedId] = useState(null)
  
  return (
    <div>
      <h3> Bad Implementation (Render All Items)</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
 Rendering {items.length.toLocaleString()} items at once - scroll will be janky!
      </p>
      
      <div style={{ 
        height: '500px', 
        overflow: 'auto', 
        border: '1px solid #3a3a3a',
        borderRadius: '8px',
        background: '#2a2a2a'
      }}>
        {items.map(item => (
          <div
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            style={{
              padding: '1rem',
              borderBottom: '1px solid #3a3a3a',
              cursor: 'pointer',
              background: selectedId === item.id ? '#4a4a4a' : 'transparent',
              transition: 'background 0.2s'
            }}
          >
            <div style={{ fontWeight: 'bold' }}>{item.name}</div>
            <div style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' }}>
              {item.category} - {item.description}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
              Value: ${item.value.toFixed(2)} | {item.timestamp}
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#3a1a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#ff8888' }}>
 Problem: All {items.length.toLocaleString()} DOM nodes created at once.
          Open Performance tab and record while scrolling - see frame drops!
        </p>
      </div>
    </div>
  )
}

// Virtualized list using @tanstack/react-virtual
function GoodLargeList() {
  const items = useMemo(() => generateLargeDataset(10000), [])
  const [selectedId, setSelectedId] = useState(null)
  const parentRef = useRef(null)
  
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 120,
    overscan: 5,
  })
  
  return (
    <div>
      <h3> Good Implementation (Virtualized)</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
 Only rendering visible items - smooth scrolling even with {items.length.toLocaleString()} items!
      </p>
      
      <div 
        ref={parentRef}
        style={{ 
          height: '500px',
          overflow: 'auto',
          border: '1px solid #3a3a3a',
          borderRadius: '8px',
          background: '#2a2a2a'
        }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const item = items[virtualRow.index]
            const isSelected = selectedId === item.id
            
            return (
              <div
                key={virtualRow.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div
                  style={{
                    padding: '1rem',
                    borderBottom: '1px solid #3a3a3a',
                    cursor: 'pointer',
                    background: isSelected ? '#4a4a4a' : '#2a2a2a',
                    transition: 'background 0.2s',
                    height: '100%'
                  }}
                  onClick={() => setSelectedId(item.id)}
                >
                  <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                  <div style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' }}>
                    {item.category} - {item.description}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
                    Value: ${item.value.toFixed(2)} | {item.timestamp}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88' }}>
 Solution: Only ~8-10 DOM nodes at a time (visible viewport).
          Check Performance tab - smooth 60fps scrolling!
        </p>
      </div>
    </div>
  )
}

function Demo5() {
  const [version, setVersion] = useState('bad');
  const [itemCount, setItemCount] = useState(10000);
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false);
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 5: Large List Rendering (Virtualization)</h1>
        <p>Show how virtualization enables smooth scrolling for thousands of items</p>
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
          <h3> </h3>
          <ul>
            <li>Open <strong>Chrome DevTools → Performance</strong> tab</li>
            <li>Start recording</li>
            <li>Try scrolling the Bad version - notice janky scrolling, FPS drops</li>
            <li>Stop recording - see frame drops and long tasks</li>
            <li>Switch to Good version - scroll smoothly</li>
            <li>Record again - see consistent 60fps</li>
            <li>Inspect DOM - Bad version has thousands of nodes, Good version has ~10</li>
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
 Bad (Render All)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
 Good (Virtualized)
          </button>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ fontSize: '0.9rem' }}>Items: {itemCount.toLocaleString()}</label>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' && <BadLargeList />}
        {version === 'good' && <GoodLargeList />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4> Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Rendering thousands of DOM nodes causes janky scrolling and high memory usage</li>
            <li><strong>Solution</strong>: List virtualization - only render visible items</li>
            <li>Use libraries like <code>@tanstack/react-virtual</code>, <code>react-window</code>, or <code>react-virtualized</code></li>
            <li>Dramatically reduces DOM nodes (10k → ~10 visible)</li>
            <li>Maintains smooth 60fps scrolling</li>
            <li>Lower memory footprint</li>
            <li>Works for tables, lists, grids</li>
          </ul>
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a1a1a', borderRadius: '8px' }}>
            <h5>Popular Libraries:</h5>
            <ul style={{ marginTop: '0.5rem' }}>
              <li><code>react-window</code> - Lightweight, maintained by same author as react-virtualized</li>
              <li><code>react-virtualized</code> - Feature-rich but larger bundle</li>
              <li><code>@tanstack/react-virtual</code> - Modern, headless virtualization</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Demo5

