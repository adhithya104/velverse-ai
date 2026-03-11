import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home           from './pages/Home'
import Login          from './pages/Login'
import Signup         from './pages/Signup'
import Dashboard      from './pages/Dashboard'
import Pricing        from './pages/Pricing'
import Billing        from './pages/Billing'
import Community      from './pages/Community'
import SuccessStories from './pages/SuccessStories'

import SoftwareDev      from './squads/SoftwareDev'
import WebDev           from './squads/WebDev'
import UIUX             from './squads/UIUX'
import DigitalMarketing from './squads/DigitalMarketing'
import DataAnalysis     from './squads/DataAnalysis'

/* Pages that use the full-screen sidebar dashboard layout (no top navbar/footer) */
const DASHBOARD_ROUTES = ['/dashboard']

function Layout() {
  const loc      = useLocation()
  const isLogin  = ['/login','/signup'].includes(loc.pathname)
  const isDash   = DASHBOARD_ROUTES.some(r => loc.pathname.startsWith(r))
  const hideFoot = isLogin || isDash

  return (
    <>
      {!isDash && !isLogin && <Navbar />}
      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/signup"        element={<Signup />} />
        <Route path="/dashboard"     element={<Dashboard />} />
        <Route path="/pricing"       element={<Pricing />} />
        <Route path="/billing"       element={<Billing />} />
        <Route path="/community"     element={<Community />} />
        <Route path="/success-stories" element={<SuccessStories />} />
        <Route path="/squads/software"  element={<SoftwareDev />} />
        <Route path="/squads/web"       element={<WebDev />} />
        <Route path="/squads/uiux"      element={<UIUX />} />
        <Route path="/squads/marketing" element={<DigitalMarketing />} />
        <Route path="/squads/data"      element={<DataAnalysis />} />
      </Routes>
      {!hideFoot && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  )
}
