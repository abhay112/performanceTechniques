import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import './App.css'
import Demo1 from './demos/Demo1'
import Demo2 from './demos/Demo2'
import Demo3 from './demos/Demo3'
import Demo4 from './demos/Demo4'
import Demo5 from './demos/Demo5'
import Demo6 from './demos/Demo6'
import Demo7 from './demos/Demo7'
import Demo8 from './demos/Demo8'

function Navigation() {
  const location = useLocation()
  
  const demos = [
    { path: '/demo1', label: 'Demo 1: Unnecessary Re-renders', description: 'React.memo & useCallback' },
    { path: '/demo2', label: 'Demo 2: Main Thread Blocking', description: 'Web Workers & Chunking' },
    { path: '/demo3', label: 'Demo 3: API Latency', description: 'Processing Optimization' },
    { path: '/demo4', label: 'Demo 4: Route Change Performance', description: 'Code Splitting' },
    { path: '/demo5', label: 'Demo 5: Large List Rendering', description: 'Virtualization' },
    { path: '/demo6', label: 'Demo 6: Bundle Size Impact', description: 'Tree Shaking' },
    { path: '/demo7', label: 'Demo 7: Perceived Performance', description: 'Optimistic UI' },
    { path: '/demo8', label: 'Demo 8: Memory Management', description: 'Memory Leaks & DevTools' },
  ]

  return (
    <nav className="nav-sidebar">
      <div className="nav-header">
        <h1><Link to="/">🚀 React Performance</Link></h1>
        <p>Interactive demos showing performance issues and fixes</p>
      </div>
      <ul className="nav-list">
        {demos.map(demo => (
          <li key={demo.path}>
            <Link 
              to={demo.path}
              className={location.pathname === demo.path ? 'active' : ''}
            >
              <div className="nav-item-label">{demo.label}</div>
              <div className="nav-item-desc">{demo.description}</div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="nav-footer">
        <p>💡 Use React Profiler & Chrome DevTools Performance tab</p>
      </div>
    </nav>
  )
}

function Home() {
  return (
    <div className="home">
      <h1>Welcome to React Performance Demos</h1>
      <p>Select a demo from the sidebar to begin</p>
      <div className="home-content">
        <div className="demo-card">
          <h3>🎯 Golden Rule</h3>
          <p>Always show: <strong>Problem → Measurement → Fix → Improvement</strong></p>
        </div>
        <div className="demo-card">
          <h3>🧪 Best 4 Demos</h3>
          <ul>
            <li><Link to="/demo1">Demo 1: Unnecessary Re-renders</Link></li>
            <li><Link to="/demo2">Demo 2: Main Thread Blocking</Link></li>
            <li><Link to="/demo4">Demo 4: Route Change Performance</Link></li>
            <li><Link to="/demo7">Demo 7: Perceived Performance</Link></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navigation />
        <main className="demo-container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/demo1" element={<Demo1 />} />
            <Route path="/demo2" element={<Demo2 />} />
            <Route path="/demo3" element={<Demo3 />} />
            <Route path="/demo4" element={<Demo4 />} />
            <Route path="/demo5" element={<Demo5 />} />
            <Route path="/demo6" element={<Demo6 />} />
            <Route path="/demo7" element={<Demo7 />} />
            <Route path="/demo8" element={<Demo8 />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
