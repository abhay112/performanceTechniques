export default function HeavyComponentLazy() {
  const data = Array.from({ length: 5000 }, (_, i) => i)

  return (
    <div style={{ padding: '2rem', background: '#1a3a1a', borderRadius: '8px' }}>
      <h3 style={{ color: '#4ade80', marginBottom: '1rem' }}>Lazy Heavy Component</h3>
      <p style={{ marginBottom: '1rem' }}>
        This component is loaded lazily - it's in a separate chunk.
        Check Network tab - you should see a new chunk file downloaded!
      </p>
      <div style={{ 
        maxHeight: '300px', 
        overflow: 'auto', 
        background: '#1a2a1a', 
        padding: '1rem',
        borderRadius: '8px'
      }}>
        {data.slice(0, 100).map(i => (
          <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #2a3a2a' }}>
            Item {i}
          </div>
        ))}
      </div>
      <div style={{ 
        marginTop: '1rem', 
        padding: '1rem', 
        background: '#1a2a1a', 
        borderRadius: '8px',
        border: '1px solid #4ade80'
      }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
          Check Network Tab
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → You should see a new chunk file (e.g., "chunk-*.js")
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → This chunk contains only this component
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → Initial bundle stayed small!
        </p>
      </div>
    </div>
  )
}

