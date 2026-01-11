import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeavyComponentEager from './HeavyComponentEager'

// lazy imports different file
const HeavyComponentLazy = lazy(() => import('./HeavyComponentLazy'))

function BadRouteDemo() {
  return (
    <div>
      <h3 style={{ color: '#ff6b6b', marginBottom: '1rem' }}>Bad Implementation (Eager Loading)</h3>
      <p style={{ marginBottom: '1rem' }}>
        The heavy component is imported at the top level, so it's included in the main bundle.
        All JavaScript is loaded upfront, even if the user never uses this feature.
      </p>
      
      <div style={{ 
        padding: '1rem', 
        background: '#3a1a1a', 
        borderRadius: '8px',
        marginBottom: '1rem',
        border: '1px solid #ff4444'
      }}>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
          Check Network Tab (Refresh Page)
        </p>
        <p style={{ fontSize: '0.85rem', color: '#ff8888', margin: '0.25rem 0' }}>
          → Initial bundle is large (includes heavy component)
        </p>
        <p style={{ fontSize: '0.85rem', color: '#ff8888', margin: '0.25rem 0' }}>
          → All JS loaded upfront, blocking initial render
        </p>
      </div>

      <HeavyComponentEager />
    </div>
  )
}

function GoodRouteDemo() {
  const [show, setShow] = useState(false)

  return (
    <div>
      <h3 style={{ color: '#4ade80', marginBottom: '1rem' }}>Good Implementation (Lazy Loading)</h3>
      <p style={{ marginBottom: '1rem' }}>
        The heavy component is loaded lazily using React.lazy(). It's split into a separate chunk
        that only downloads when needed.
      </p>

      {!show && (
        <div style={{ 
          padding: '2rem', 
          background: '#1a3a1a', 
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '1rem'
        }}>
          <button 
            onClick={() => setShow(true)}
            style={{
              padding: '1rem 2rem',
              fontSize: '1.1rem',
              background: '#4ade80',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Load Heavy (Lazy)
          </button>
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#88ff88' }}>
            Click to load the heavy component on demand
          </p>
        </div>
      )}

      {show && (
        <Suspense fallback={
          <div style={{ 
            padding: '2rem', 
            background: '#1a3a1a', 
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <p style={{ color: '#88ff88' }}>Loading heavy component...</p>
            <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.5rem' }}>
              Check Network tab - chunk is being downloaded now!
            </p>
          </div>
        }>
          <HeavyComponentLazy />
        </Suspense>
      )}

      <div style={{ 
        marginTop: '1rem', 
        padding: '1rem', 
        background: '#1a3a1a', 
        borderRadius: '8px',
        border: '1px solid #4ade80'
      }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
          Check Network Tab (After Clicking Button)
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → Initial bundle is small (heavy component not included)
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → When you click "Load Heavy (Lazy)", a new chunk downloads
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88', margin: '0.25rem 0' }}>
          → This is code splitting in action!
        </p>
      </div>
    </div>
  )
}

function Demo4() {
  const [searchParams, setSearchParams] = useSearchParams()
  const type = searchParams.get('type') || 'bad'
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)

  const handleTypeChange = (newType) => {
    setSearchParams({ type: newType })
  }

  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 4: Route Change Performance</h1>
        <p>Demonstrate code splitting and lazy loading with React.lazy()</p>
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
        <div style={{ 
          padding: '1rem', 
          background: '#2a1a1a', 
          borderRadius: '8px',
          marginBottom: '1rem',
          border: '1px solid #ff6b6b'
        }}>
          <p style={{ color: '#ff8888', fontWeight: 'bold', marginBottom: '0.5rem' }}>
          IMPORTANT: Code splitting differences are ONLY visible in production build.
          </p>
          <p style={{ fontSize: '0.9rem', color: '#ffaa88', margin: '0.25rem 0' }}>
            → In dev mode, Vite serves ES modules individually (no real bundles)
          </p>
          <p style={{ fontSize: '0.9rem', color: '#ffaa88', margin: '0.25rem 0' }}>
            → Run <code style={{ background: '#1a1a1a', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>npm run build</code> then <code style={{ background: '#1a1a1a', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>npm run preview</code>
          </p>
          <p style={{ fontSize: '0.9rem', color: '#ffaa88', margin: '0.25rem 0' }}>
            → Open <code style={{ background: '#1a1a1a', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>http://localhost:4173/demo4?type=bad</code> or <code style={{ background: '#1a1a1a', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>?type=good</code>
          </p>
        </div>
        <ol>
          <li>Open <strong>Network tab</strong> in DevTools (Filter: JS)</li>
          <li>Go to <code>/demo4?type=bad</code> and <strong>Refresh</strong></li>
          <li>Observe: Heavy chunk already loaded, larger JS transferred</li>
          <li>Switch to <code>/demo4?type=good</code> and <strong>Refresh</strong></li>
          <li>Observe: Heavy chunk NOT present, smaller bundle</li>
          <li>Click <strong>"Load Heavy (Lazy)"</strong> → See new JS chunk appear</li>
        </ol>
        </div>
      </div>

      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        background: '#2a2a2a', 
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Current mode:</p>
        <p style={{ color: type === 'bad' ? '#ff8888' : '#88ff88', fontSize: '1.1rem', marginBottom: '1rem' }}>
          {type === 'bad' ? 'Bad (Eager Loading)' : 'Good (Lazy Loading)'}
        </p>
        <div className="toggle-container">
          <span className="toggle-label">Show:</span>
          <div className="toggle-buttons">
            <button
              className={`toggle-btn danger ${type === 'bad' ? 'active' : ''}`}
              onClick={() => handleTypeChange('bad')}
            >
              Bad (Eager)
            </button>
            <button
              className={`toggle-btn success ${type === 'good' ? 'active' : ''}`}
              onClick={() => handleTypeChange('good')}
            >
              Good (Lazy)
            </button>
          </div>
        </div>
      </div>

      <div className="demo-content">
        {type === 'bad' && <BadRouteDemo />}
        {type === 'good' && <GoodRouteDemo />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4> Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Large bundles increase initial load time and parse/compile time</li>
            <li><strong>Solution</strong>: Code splitting with React.lazy() and dynamic imports</li>
            <li>Split code by route or feature - load only what's needed</li>
            <li>Use React.lazy() with Suspense for easy code splitting</li>
            <li>Check Network tab to verify chunks are loaded separately</li>
            <li><strong>Note</strong>: Code splitting differences are only visible in production builds, not dev mode</li>
            <li>Use tools like webpack-bundle-analyzer to identify splitting opportunities</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Demo4
