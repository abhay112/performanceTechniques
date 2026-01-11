export default function HeavyComponentEager() {
  const data = Array.from({ length: 5000 }, (_, i) => i)

  return (
    <div style={{ padding: '2rem', background: '#3a1a1a', borderRadius: '8px' }}>
      <h3 style={{ color: '#ff6b6b', marginBottom: '1rem' }}>Eager Heavy Component</h3>
      <p style={{ marginBottom: '1rem' }}>
        This component is loaded eagerly - it's included in the main bundle.
        Check Network tab after refresh - you'll see it's already loaded.
      </p>
      <div style={{ 
        maxHeight: '300px', 
        overflow: 'auto', 
        background: '#2a1a1a', 
        padding: '1rem',
        borderRadius: '8px'
      }}>
        {data.slice(0, 100).map(i => (
          <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #4a1a1a' }}>
            Item {i}
          </div>
        ))}
      </div>
    </div>
  )
}

