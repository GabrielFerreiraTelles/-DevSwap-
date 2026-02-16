import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Messages from './pages/Messages'
import ProjectDetail from './pages/ProjectDetail'
import Settings from './pages/Settings'
import MyProjects from './pages/MyProjects'
import Social from './pages/Social'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/social" element={<Social />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/my-projects" element={<MyProjects />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  )
}

export default App
