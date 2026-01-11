import { useState } from 'react'

// Import entire library when only need one function
// This will add ~70KB to your bundle
import _ from 'lodash'

// Tree shaking and selective imports
// Only import what you need - much smaller bundle
import debounce from 'lodash/debounce'
import format from 'date-fns/format'

// Import entire library when only need one function
function BadBundleDemo() {
  const [result, setResult] = useState(null)
  
  // Using lodash - entire library (~70KB) is in bundle
  const handleUseDebounce = () => {
    // Using debounce from lodash (but entire lodash is imported)
    const debouncedFn = _.debounce((value) => {
      console.log('Debounced:', value)
    }, 300)
    
    debouncedFn('test')
    setResult('Used debounce from lodash (entire ~70KB library loaded)')
  }
  
  // Using moment.js equivalent - entire library loaded
  const handleFormatDate = () => {
    // Simulating moment.js usage (entire library imported)
    const formatted = '2024-01-15' // Would use moment() if imported
    setResult(`Formatted date: ${formatted} (entire date library loaded)`)
  }
  
  return (
    <div>
      <h3>Bad Implementation (Import Entire Library)</h3>
      <p style={{ color: '#ff8888', marginBottom: '1rem' }}>
        Entire library imported even though only one function is needed.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button 
          onClick={handleUseDebounce}
          style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
        >
          Use Debounce (Loads Entire Lodash ~70KB)
        </button>
      <button 
          onClick={handleFormatDate}
          style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
      >
          Format Date (Entire Library)
      </button>
      </div>
      
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#3a1a1a', borderRadius: '8px' }}>
          <p>{result}</p>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#2a1a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#ff8888', marginBottom: '0.5rem' }}>
          Problem: <code>import _ from 'lodash'</code> adds ~70KB to bundle
        </p>
        <p style={{ fontSize: '0.85rem', color: '#ff8888' }}>
          Even though we only use debounce, the entire lodash library is included!
        </p>
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
        <h4>Bundle Size Impact:</h4>
        <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
          <strong style={{ color: '#ff8888' }}>With entire lodash:</strong> Bundle increases by ~70KB
        </p>
        <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' }}>
          Check build output - lodash will appear in bundle analyzer
        </p>
      </div>
    </div>
  )
}

// Tree shaking and selective imports
function GoodBundleDemo() {
  const [result, setResult] = useState(null)
  
  // Only import what you need - tree shaking works
  const handleUseDebounce = () => {
    // Using debounce - only ~2KB added to bundle
    const debouncedFn = debounce((value) => {
      console.log('Debounced:', value)
    }, 300)
    
    debouncedFn('test')
    setResult('Used debounce (only ~2KB loaded, entire library excluded!)')
  }
  
  // Using date-fns with tree shaking
  const handleFormatDate = () => {
    // Only format function is included (~10KB vs ~280KB for moment.js)
    const formatted = format(new Date(), 'yyyy-MM-dd')
    setResult(`Formatted date: ${formatted} (only format function loaded ~10KB)`)
  }
  
  return (
    <div>
      <h3>Good Implementation (Tree Shaking & Selective Imports)</h3>
      <p style={{ color: '#88ff88', marginBottom: '1rem' }}>
        Only import what you need - unused code is eliminated.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button 
          onClick={handleUseDebounce}
          style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
        >
          Use Debounce (Only ~2KB Loaded)
        </button>
      <button 
          onClick={handleFormatDate}
          style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
      >
          Format Date (Tree Shaken ~10KB)
      </button>
      </div>
      
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a3a1a', borderRadius: '8px' }}>
          <p>{result}</p>
        </div>
      )}
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a2a1a', borderRadius: '8px' }}>
        <p style={{ fontSize: '0.9rem', color: '#88ff88', marginBottom: '0.5rem' }}>
          Solution: <code>import debounce from 'lodash/debounce'</code> adds only ~2KB
        </p>
        <p style={{ fontSize: '0.85rem', color: '#88ff88' }}>
          Tree shaking eliminates unused code - save ~68KB!
        </p>
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a2a1a', borderRadius: '8px' }}>
        <h4>Bundle Size Impact:</h4>
        <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
          <strong style={{ color: '#88ff88' }}>With selective imports:</strong> Only ~2-10KB added
        </p>
        <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' }}>
          Check build output - much smaller bundle size!
        </p>
      </div>
    </div>
  )
}

function Demo6() {
  const [version, setVersion] = useState('bad')
  const [isInstructionsExpanded, setIsInstructionsExpanded] = useState(false)
  
  return (
    <div className="demo-wrapper">
      <div className="demo-header">
        <h1>Demo 6: Bundle Size Impact</h1>
        <p>Demonstrate how tree shaking and selective imports reduce bundle size</p>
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
          <ol style={{ lineHeight: '1.8' }}>
          <li><strong>Build the app:</strong> Run <code>npm run build</code> in terminal
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem', fontSize: '0.9rem' }}>
              <li>Shows bundle sizes in terminal output</li>
              <li>Example: <code>index-ZEno-_54.js: 306.82 kB │ gzip: 90.92 kB</code></li>
            </ul>
          </li>
          <li><strong>Show Network tab (BEST METHOD):</strong>
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
              <li>Open Chrome DevTools → Network tab</li>
              <li>Run <code>npm run preview</code> (or use dev server)</li>
              <li>Navigate to <code>http://localhost:4173/demo6</code></li>
              <li>Refresh page → Filter by "JS"</li>
              <li>Show main bundle size (e.g., ~307KB = 306.82 kB)</li>
              <li>Point out: "This is what users download"</li>
            </ul>
          </li>
          <li><strong>Show code examples:</strong>
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
              <li>Scroll down to "Real-World Examples" section</li>
              <li>Show the difference:
                <ul style={{ marginLeft: '1rem', fontSize: '0.85rem' }}>
                  <li><code>import _ from 'lodash'</code> → ~70KB</li>
                  <li> <code>import debounce from 'lodash/debounce'</code> → ~2KB</li>
                </ul>
              </li>
            </ul>
          </li>
          <li><strong>Use Lighthouse (Optional):</strong>
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
              <li>Chrome DevTools → Lighthouse tab</li>
              <li>Run analysis → Show Performance score</li>
              <li>Point out "Bundle size" in the report</li>
            </ul>
          </li>
          <li><strong>Key message:</strong> Smaller bundles = faster load time = better UX</li>
        </ol>
        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: '#2a1a1a', 
          borderRadius: '8px',
          border: '1px solid #ff6b6b'
        }}>
          <p style={{ fontSize: '0.9rem', color: '#ffaa88', margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>
            Demo Tip: This demo uses REAL libraries (lodash) to show actual bundle size differences.
          </p>
          <p style={{ fontSize: '0.85rem', color: '#ffaa88', margin: '0 0 0.5rem 0' }}>
            <strong>Note:</strong> Both versions are imported, so current bundle includes lodash (~70KB). 
            To see the actual difference:
          </p>
          <ol style={{ fontSize: '0.85rem', margin: '0.5rem 0 0 1.5rem', lineHeight: '1.8' }}>
            <li>Comment out lines 5-6 (Bad imports) → Build → See smaller bundle</li>
            <li>Comment out lines 9-10 (Good imports) → Build → See larger bundle</li>
            <li>Compare the two bundle sizes (~70KB difference!)</li>
          </ol>
        </div>
        
        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: '#1a2a2a', 
          borderRadius: '8px',
          border: '1px solid #4ade80'
        }}>
          <h4 style={{ color: '#88ff88', marginTop: '0', marginBottom: '0.75rem' }}> Bundle Size Comparison (When Using Only One Version):</h4>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.8' }}>
            <div style={{ marginBottom: '0.5rem', padding: '0.75rem', background: '#2a1a1a', borderRadius: '6px' }}>
              <strong style={{ color: '#ff8888' }}>Bad Version (entire lodash):</strong>
              <ul style={{ margin: '0.5rem 0 0 1.5rem', fontSize: '0.85rem' }}>
                <li>Bundle size: <strong>~407KB</strong> (base ~307KB + lodash ~100KB)</li>
                <li>Gzipped: <strong>~126KB</strong></li>
                <li style={{ color: '#ff8888', marginTop: '0.5rem' }}> Entire lodash library included!</li>
              </ul>
            </div>
            <div style={{ padding: '0.75rem', background: '#1a2a1a', borderRadius: '6px' }}>
              <strong style={{ color: '#88ff88' }}>Good Version (selective imports):</strong>
              <ul style={{ margin: '0.5rem 0 0 1.5rem', fontSize: '0.85rem' }}>
                <li>Bundle size: <strong>~309KB</strong> (base ~307KB + debounce ~2KB)</li>
                <li>Gzipped: <strong>~93KB</strong></li>
                <li style={{ color: '#88ff88', marginTop: '0.5rem', fontWeight: 'bold' }}> Saved: ~98KB (uncompressed) / ~33KB (gzipped)</li>
        </ul>
            </div>
            <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: '#1a1a2a', borderRadius: '6px', fontSize: '0.85rem', color: '#888' }}>
              <p style={{ margin: '0' }}>
                <strong>Current build includes lodash:</strong> Run <code>npm run build</code> to see ~407KB bundle.
                Comment out lines 5-6 to see ~309KB bundle (Good version only).
              </p>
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
 Bad (Import All)
          </button>
          <button 
            className={`toggle-btn success ${version === 'good' ? 'active' : ''}`}
            onClick={() => setVersion('good')}
          >
 Good (Tree Shaking)
          </button>
        </div>
      </div>

      <div className="demo-content">
        {version === 'bad' && <BadBundleDemo />}
        {version === 'good' && <GoodBundleDemo />}
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#1a1a2a', borderRadius: '8px' }}>
          <h4> Key Takeaways</h4>
          <ul>
            <li><strong>Problem</strong>: Importing entire libraries bloats bundle size</li>
            <li><strong>Solution</strong>: Tree shaking + selective imports</li>
            <li>Use ES6 imports: <code>import debounce from 'lodash/debounce'</code></li>
            <li>Avoid default imports: <code>import _ from 'lodash'</code></li>
            <li>Modern bundlers (Webpack, Vite, Rollup) support tree shaking</li>
            <li>Use bundle analyzers to identify large dependencies</li>
            <li>Consider alternatives: date-fns instead of moment.js, lodash-es for tree shaking</li>
          </ul>
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a1a1a', borderRadius: '8px' }}>
            <h5>Real-World Examples:</h5>
            <div style={{ fontSize: '0.85rem', fontFamily: 'monospace', lineHeight: '1.8' }}>
              <div style={{ color: '#ff8888', marginBottom: '0.5rem' }}>
 import moment from 'moment' // ~280KB
              </div>
              <div style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
 import {'{'} format {'}'} from 'date-fns' // ~10KB (tree-shaken)
              </div>
              <div style={{ color: '#ff8888', marginBottom: '0.5rem' }}>
 import _ from 'lodash' // ~70KB
              </div>
              <div style={{ color: '#88ff88', marginBottom: '0.5rem' }}>
 import debounce from 'lodash/debounce' // ~2KB
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#1a1a1a', borderRadius: '8px' }}>
            <h5>Bundle Analysis Tools:</h5>
            <ul style={{ fontSize: '0.9rem' }}>
              <li><code>source-map-explorer</code> - CLI tool</li>
              <li><code>webpack-bundle-analyzer</code> - Visual analyzer</li>
              <li><code>rollup-plugin-visualizer</code> - For Rollup/Vite</li>
              <li>Chrome DevTools → Coverage tab</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Demo6

