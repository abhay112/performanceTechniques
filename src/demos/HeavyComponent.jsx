// Heavy component that will be code-split into a separate chunk
// This file should only be imported lazily for the "good" implementation

function HeavyComponent() {
  // Simulate a heavy component with lots of code/logic
  // In a real app, this might be a complex feature module
  const largeArray = Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    value: Math.random() * 1000,
    name: `Heavy Item ${i}`,
    processed: i * 2 + Math.sin(i) * 100,
    data: `Item ${i} with lots of data and computations ${Math.random() * 1000}`
  }))
  
  return (
    <div style={{ padding: '2rem', background: '#1a3a1a', borderRadius: '8px' }}>
      <h2 style={{ color: '#4ade80', marginBottom: '1rem' }}>✅ Heavy Component Loaded</h2>
      <p style={{ marginBottom: '1rem' }}>
        This component contains {largeArray.length.toLocaleString()} items and represents a heavy feature module.
        It's loaded lazily using React.lazy() and code-split into a separate chunk.
      </p>
      <div style={{ marginTop: '1rem' }}>
        <p>Large data array: {largeArray.length.toLocaleString()} items</p>
        <div style={{ 
          maxHeight: '300px', 
          overflow: 'auto', 
          marginTop: '1rem', 
          background: '#1a2a1a', 
          padding: '1rem',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '0.9rem', color: '#88ff88', marginBottom: '0.5rem' }}>
            Sample data (first 20 items):
          </p>
          {largeArray.slice(0, 20).map(item => (
            <div 
              key={item.id} 
              style={{ 
                padding: '0.5rem', 
                borderBottom: '1px solid #2a3a2a',
                fontSize: '0.85rem'
              }}
            >
              {item.name}: {item.value.toFixed(2)} (processed: {item.processed.toFixed(2)})
            </div>
          ))}
          <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '1rem' }}>
            ... and {largeArray.length - 20} more items
          </p>
        </div>
      </div>
      <div style={{ 
        marginTop: '1rem', 
        padding: '1rem', 
        background: '#1a2a1a', 
        borderRadius: '8px',
        border: '1px solid #4ade80'
      }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
          ✅ Check Network Tab
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → You should see a new chunk file downloaded (e.g., "chunk-*.js")
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → This chunk contains only this heavy component
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → Initial bundle is smaller, faster initial load
        </p>
      </div>
    </div>
  )
}

export default HeavyComponent

