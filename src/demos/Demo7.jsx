import { useState } from 'react'

// Simulate API call
async function saveToServer(data) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500))
  return { success: true, id: Math.random(), ...data }
}

// Wait for server response before updating UI
function BadPerceivedPerformance() {
  const [items, setItems] = useState([
    { id: 1, text: 'Item 1', saved: true },
    { id: 2, text: 'Item 2', saved: true }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [input, setInput] = useState('')
  
  const handleAdd = async () => {
    if (!input.trim()) return
    
    setIsLoading(true)
    try {
      const newItem = await saveToServer({ text: input })
      setItems([...items, { ...newItem, saved: true }])
      setInput('')
    } catch (error) {
      alert('Error saving item')
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleDelete = async (id) => {
    setIsLoading(true)
    // Simulate delete API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setItems(items.filter(item => item.id !== id))
    setIsLoading(false)
  }
  
  return (
    <div>
      <h3> Bad Implementation (Wait for Server)</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
 UI waits for server response - feels slow even if server is fast
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Add new item..."
          style={{ 
            padding: '0.75rem', 
            fontSize: '1rem', 
            flex: 1,
            background: '#2a2a2a',
            border: '1px solid #3a3a3a',
            borderRadius: '6px',
            color: '#fff'
          }}
          disabled={isLoading}
        />
        <button 
          onClick={handleAdd}
          disabled={isLoading || !input.trim()}
          style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}
        >
          {isLoading ? 'Saving...' : 'Add'}
        </button>
      </div>
      
      <div style={{ background: '#2a2a2a', borderRadius: '8px', padding: '1rem' }}>
        {items.map(item => (
          <div
            key={item.id}
            style={{
              padding: '1rem',
              marginBottom: '0.5rem',
              background: '#1a1a1a',
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span>{item.text}</span>
            <button
              onClick={() => handleDelete(item.id)}
              disabled={isLoading}
              style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#3a1a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#ff8888' }}>
 Problem: User waits ~1.5 seconds after clicking "Add" before seeing the item appear.
          App feels slow even though the action completes successfully.
        </p>
      </div>
    </div>
  )
}

// Optimistic UI updates
function GoodPerceivedPerformance() {
  const [items, setItems] = useState([
    { id: 1, text: 'Item 1', saved: true },
    { id: 2, text: 'Item 2', saved: true }
  ])
  const [input, setInput] = useState('')
  
  const handleAdd = async () => {
    if (!input.trim()) return
    
    const tempId = `temp-${Date.now()}`
    const newItem = { id: tempId, text: input, saved: false }
    
    //  Optimistic update - show immediately
    setItems([...items, newItem])
    setInput('')
    
    try {
      // Save to server in background
      const savedItem = await saveToServer({ text: input })
      // Update with real ID from server
      setItems(items => 
        items.map(item => 
          item.id === tempId ? { ...savedItem, saved: true } : item
        )
      )
    } catch (error) {
      // Rollback on error
      setItems(items => items.filter(item => item.id !== tempId))
      alert('Error saving item')
    }
  }
  
  const handleDelete = async (id) => {
    const originalItems = items
    
    //  Optimistic update - remove immediately
    setItems(items.filter(item => item.id !== id))
    
    try {
      // Delete on server in background
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      // Rollback on error
      setItems(originalItems)
      alert('Error deleting item')
    }
  }
  
  return (
    <div>
      <h3> Good Implementation (Optimistic UI)</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
 UI updates immediately - app feels instant!
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Add new item..."
          style={{ 
            padding: '0.75rem', 
            fontSize: '1rem', 
            flex: 1,
            background: '#2a2a2a',
            border: '1px solid #3a3a3a',
            borderRadius: '6px',
            color: '#fff'
          }}
        />
        <button 
          onClick={handleAdd}
          disabled={!input.trim()}
          style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}
        >
          Add
        </button>
      </div>
      
      <div style={{ background: '#2a2a2a', borderRadius: '8px', padding: '1rem' }}>
        {items.map(item => (
          <div
            key={item.id}
            style={{
              padding: '1rem',
              marginBottom: '0.5rem',
              background: '#1a1a1a',
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              opacity: item.saved ? 1 : 0.7,
              border: item.saved ? 'none' : '1px dashed #44ff44'
            }}
          >
            <span>
              {item.text}
              {!item.saved && <span style={{ fontSize: '0.75rem', color: '#88ff88', marginLeft: '0.5rem' }}>(saving...)</span>}
            </span>
            <button
              onClick={() => handleDelete(item.id)}
              style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88' }}>
 Solution: UI updates immediately, server sync happens in background.
          Notice how items appear instantly - app feels much faster!
        </p>
      </div>
    </div>
  )
}

// Skeleton loader example
function SkeletonLoaderDemo() {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState(null)
  
  const loadData = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setData([
      { id: 1, title: 'Item 1', description: 'Description 1' },
      { id: 2, title: 'Item 2', description: 'Description 2' },
      { id: 3, title: 'Item 3', description: 'Description 3' }
    ])
    setIsLoading(false)
  }
  
  return (
    <div>
      <h3> Skeleton Loaders (Another Perceived Performance Technique)</h3>
      <button 
        onClick={loadData}
        disabled={isLoading}
        style={{ padding: '1rem 2rem', fontSize: '1.1rem', marginBottom: '1rem' }}
      >
        {isLoading ? 'Loading...' : 'Load Data'}
      </button>
      
      <div style={{ background: '#2a2a2a', borderRadius: '8px', padding: '1rem' }}>
        {isLoading ? (
          // Skeleton loader
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                padding: '1rem',
                marginBottom: '0.5rem',
                background: '#1a1a1a',
                borderRadius: '6px'
              }}
            >
              <div style={{
                height: '20px',
                background: 'linear-gradient(90deg, #2a2a2a 25%, #3a3a3a 50%, #2a2a2a 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite',
                borderRadius: '4px',
                marginBottom: '0.5rem'
              }} />
              <div style={{
                height: '16px',
                width: '60%',
                background: 'linear-gradient(90deg, #2a2a2a 25%, #3a3a3a 50%, #2a2a2a 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite',
                borderRadius: '4px'
              }} />
            </div>
          ))
        ) : (
          data?.map(item => (
            <div
              key={item.id}
              style={{
                padding: '1rem',
                marginBottom: '0.5rem',
                background: '#1a1a1a',
                borderRadius: '6px'
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{item.title}</div>
              <div style={{ fontSize: '0.9rem', color: '#888' }}>{item.description}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function Demo7() {
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  return (
    <div className="demo-wrapper">
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
      
      <div className="demo-header">
        <h1>Demo 7: Perceived Performance Improvement</h1>
        <p>Same logic, better UX - Optimistic UI and skeleton loaders make apps feel faster</p>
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
            <li>Click "Add" in Bad version - notice delay before item appears</li>
            <li>Click "Add" in Good version - item appears instantly!</li>
            <li>Show how optimistic updates improve perceived performance</li>
            <li>Demonstrate error handling (optimistic updates should rollback on error)</li>
            <li>Show skeleton loader example for loading states</li>
            <li>Emphasize: Same backend, but app feels much faster</li>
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
 Bad (Wait for Server)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
 Good (Optimistic UI)
          </button>
          <button 
            className={`toggle-btn success ${version === 'skeleton' ? 'active' : ''}`}
            onClick={() => setVersion('skeleton')}
          >
 Skeleton Loader
          </button>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' && <BadPerceivedPerformance />}
        {version === 'good' && <GoodPerceivedPerformance />}
        {version === 'skeleton' && <SkeletonLoaderDemo />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4> Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Waiting for server response makes app feel slow</li>
            <li><strong>Solution</strong>: Optimistic UI - update UI immediately, sync in background</li>
            <li>Always implement rollback for error cases</li>
            <li>Use skeleton loaders instead of spinners for better perceived performance</li>
            <li>Show immediate feedback (button states, visual indicators)</li>
            <li>Same backend performance, but app feels 10x faster</li>
            <li>Best for: CRUD operations, form submissions, toggles</li>
          </ul>
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a1a1a', borderRadius: '8px' }}>
            <h5>When to Use Optimistic UI:</h5>
            <ul style={{ fontSize: '0.9rem' }}>
              <li> Add/delete operations (high success rate)</li>
              <li> Toggle switches (can easily revert)</li>
              <li> Comment posting, likes, favorites</li>
              <li>Financial transactions (need confirmation)</li>
              <li>Actions with complex validation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Demo7

