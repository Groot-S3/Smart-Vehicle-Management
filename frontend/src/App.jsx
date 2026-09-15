import { useState, useEffect, useMemo } from 'react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import {
  Activity, ArrowUpRight, Bell, CarFront, ChevronDown, CircleGauge, ClipboardList,
  Download, Fuel, LayoutDashboard, Menu, Moon, Plus, RefreshCw, Search,
  Settings, ShieldCheck, Sun, Trash2, UserRound, Wrench, X, CheckCircle, AlertTriangle,
  LogOut, Key, Eye, EyeOff, FileText, Navigation, UserPlus, Clock, Printer
} from 'lucide-react'
import { api } from './api'
import './App.css'

const allNavItems = [
  { label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
  { label: 'Vehicles', icon: CarFront, roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
  { label: 'Drivers', icon: UserRound, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Fuel logs', icon: Fuel, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Maintenance', icon: Wrench, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Documents', icon: ShieldCheck, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Tracking', icon: Navigation, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Alerts', icon: Bell, roles: ['ADMIN', 'MANAGER'] },
  { label: 'Reports', icon: ClipboardList, roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
  { label: 'Settings', icon: Settings, roles: ['ADMIN'] }
]

const formatINR = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

function App() {
  // Auth Session State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fleetwise_session')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // App Navigation & UI States
  const [activePage, setActivePage] = useState('Dashboard')
  const [query, setQuery] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const workspace = 'Chennai Logistics Hub'
  const [darkMode, setDarkMode] = useState(false)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  // Data States
  const [summary, setSummary] = useState(null)
  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])
  const [fuelLogs, setFuelLogs] = useState([])
  const [maintenance, setMaintenance] = useState([])
  const [documents, setDocuments] = useState([])
  const [alerts, setAlerts] = useState([])
  const [tracking, setTracking] = useState([])
  const [usersList, setUsersList] = useState([])
  const [settings, setSettings] = useState(null)

  // Modals & Drawers
  const [modalType, setModalType] = useState(null)
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [vehicleHistory, setVehicleHistory] = useState([])

  const notify = (message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  useEffect(() => {
    let isMounted = true
    const loadFleetData = async () => {
      setLoading(true)
      try {
        const [sumRes, vehRes, driRes, fueRes, maiRes, docRes, altRes, trkRes, usrRes, setRes] = await Promise.all([
          api.getDashboardSummary(),
          api.getVehicles(),
          api.getDrivers(),
          api.getFuelLogs(),
          api.getMaintenance(),
          api.getDocuments(),
          api.getAlerts(),
          api.getTracking(),
          api.getUsers(),
          api.getSettings()
        ])
        if (isMounted) {
          setSummary(sumRes)
          setVehicles(vehRes || [])
          setDrivers(driRes || [])
          setFuelLogs(fueRes || [])
          setMaintenance(maiRes || [])
          setDocuments(docRes || [])
          setAlerts(altRes || [])
          setTracking(trkRes || [])
          setUsersList(usrRes || [])
          setSettings(setRes || {})
        }
      } catch (err) {
        console.error('Failed to sync fleet data:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    if (currentUser) {
      loadFleetData()
    }
    return () => { isMounted = false }
  }, [currentUser])

  const reloadData = async () => {
    setLoading(true)
    try {
      const [sumRes, vehRes, driRes, fueRes, maiRes, docRes, altRes, trkRes, usrRes, setRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getVehicles(),
        api.getDrivers(),
        api.getFuelLogs(),
        api.getMaintenance(),
        api.getDocuments(),
        api.getAlerts(),
        api.getTracking(),
        api.getUsers(),
        api.getSettings()
      ])
      setSummary(sumRes)
      setVehicles(vehRes || [])
      setDrivers(driRes || [])
      setFuelLogs(fueRes || [])
      setMaintenance(maiRes || [])
      setDocuments(docRes || [])
      setAlerts(altRes || [])
      setTracking(trkRes || [])
      setUsersList(usrRes || [])
      setSettings(setRes || {})
      notify('Fleet workspace refreshed')
    } catch {
      notify('Refreshed local workspace')
    } finally {
      setLoading(false)
    }
  }

  // Allowed nav items based on role
  const userRole = currentUser?.role || 'VIEWER'
  const navItems = useMemo(() => {
    return allNavItems.filter(item => item.roles.includes(userRole))
  }, [userRole])

  const unreadAlertsCount = useMemo(() => alerts.filter(a => !a.resolved).length, [alerts])

  // Login Handler
  const handleLogin = async (username, password) => {
    try {
      setLoading(true)
      const res = await api.login(username, password)
      setCurrentUser(res.user)
      localStorage.setItem('fleetwise_session', JSON.stringify(res.user))
      notify(`Welcome back, ${res.user.fullName}!`)
    } catch (err) {
      notify(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem('fleetwise_session')
    notify('Logged out of fleet workspace')
  }

  // Vehicle Details Drawer Handler
  const handleViewVehicleDetails = async (vehicle) => {
    setSelectedVehicle(vehicle)
    const history = await api.getVehicleHistory(vehicle.id)
    setVehicleHistory(history || [])
  }

  // Modal Handlers
  const handleAddVehicle = async (data) => {
    try {
      const created = await api.addVehicle(data)
      setVehicles(prev => [created, ...prev])
      notify(`Vehicle ${created.number} registered in fleet`)
      setModalType(null)
    } catch (err) {
      notify(`Error: ${err.message}`)
    }
  }

  const handleUpdateVehicle = async (id, data) => {
    const updated = await api.updateVehicle(id, data)
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...updated } : v))
    notify(`Vehicle specs updated`)
    setModalType(null)
  }

  const handleDeleteVehicle = async (id) => {
    if (window.confirm('Are you sure you want to remove this vehicle from the active fleet?')) {
      await api.deleteVehicle(id)
      setVehicles(prev => prev.filter(v => v.id !== id))
      notify(`Vehicle deleted`)
    }
  }

  const handleAddDriver = async (data) => {
    if (data.assignedVehicle && data.assignedVehicle !== 'Unassigned') {
      const existing = drivers.find(d => d.assignedVehicle === data.assignedVehicle && d.status === 'ACTIVE')
      if (existing) {
        if (!window.confirm(`Warning: Vehicle ${data.assignedVehicle} is already assigned to driver ${existing.name}. Proceed anyway?`)) {
          return
        }
      }
    }
    const created = await api.addDriver(data)
    setDrivers(prev => [created, ...prev])
    notify(`Driver ${created.name} added`)
    setModalType(null)
  }

  const handleAddFuelLog = async (data) => {
    const created = await api.addFuelLog(data)
    setFuelLogs(prev => [created, ...prev])
    if (created.anomaly) {
      notify(`⚠️ Refuel logged! Abnormal consumption alert generated (${created.anomalyPercentage}% drop).`)
    } else {
      notify(`Fuel refuel log recorded`)
    }
    setModalType(null)
  }

  const handleAddMaintenance = async (data) => {
    const created = await api.addMaintenance(data)
    setMaintenance(prev => [created, ...prev])
    notify(`Service task scheduled`)
    setModalType(null)
  }

  const handleAddDocument = async (data) => {
    const created = await api.addDocument(data)
    setDocuments(prev => [created, ...prev])
    notify(`Document uploaded to vault`)
    setModalType(null)
  }

  const handleResolveAlert = async (id) => {
    await api.resolveAlert(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a))
    notify('Alert marked as resolved')
  }

  const handleAddUser = async (data) => {
    const created = await api.addUser(data)
    setUsersList(prev => [created, ...prev])
    notify(`New user ${created.username} created with ${created.role} role`)
    setModalType(null)
  }

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to remove this user account?')) {
      await api.deleteUser(id)
      setUsersList(prev => prev.filter(u => u.id !== id))
      notify('User account deleted')
    }
  }

  // Multi-Format Export Helpers (CSV, Excel, PDF)
  const downloadCSV = (filename, headers, rows) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(cell => `"${cell || ''}"`).join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    notify(`Downloaded ${filename}`)
  }

  const printReportPDF = (title, headers, rows) => {
    const printWindow = window.open('', '_blank')
    const html = `
      <html>
        <head>
          <title>${title} - Fleetwise Report</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 20px; color: #1e293b; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            p { font-size: 12px; color: #64748b; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
            th { background: #f1f5f9; text-transform: uppercase; font-size: 10px; }
          </style>
        </head>
        <body>
          <h1>Fleetwise Operational Report - ${title}</h1>
          <p>Generated on ${new Date().toLocaleString()} · Workspace: ${workspace}</p>
          <table>
            <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c || ''}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `
    printWindow.document.write(html)
    printWindow.document.close()
    notify(`Opened PDF print window for ${title}`)
  }

  // If not logged in, render Veyro Login View
  if (!currentUser) {
    return <LoginView onLogin={handleLogin} loading={loading} notice={notice} />
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><CarFront size={20} /></div>
          <div>
            <strong>veyro</strong>
            <span>FLEET INTELLIGENCE OS</span>
          </div>
          <button className="icon-button close-nav" onClick={() => setMobileNav(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        {/* Workspace Indicator */}
        <div className="workspace-switcher-wrap">
          <div className="workspace-switcher">
            <span className="workspace-dot" /> 
            <span>{workspace}</span>
            <span className="role-tag">{userRole}</span>
          </div>
        </div>

        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activePage === label ? 'active' : ''}
              onClick={() => { setActivePage(label); setMobileNav(false) }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Alerts' && unreadAlertsCount > 0 && <b>{unreadAlertsCount}</b>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
          <button onClick={handleLogout} className="logout-nav-btn">
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content View */}
      <main className="main-content">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMobileNav(true)} aria-label="Open navigation">
            <Menu size={21} />
          </button>
          <div className="breadcrumb">
            <span>{workspace}</span>
            <i>/</i>
            <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <div className="top-search">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search fleet, driver, reg #..."
              />
              {query && <button className="clear-search" onClick={() => setQuery('')}><X size={13} /></button>}
            </div>

            <button className="icon-button sync-button" onClick={reloadData} title="Sync fleet data">
              <RefreshCw size={17} className={loading ? 'spin' : ''} />
            </button>

            {userRole !== 'VIEWER' && (
              <button className="icon-button notification" onClick={() => setActivePage('Alerts')} aria-label="Open alerts">
                <Bell size={19} />
                {unreadAlertsCount > 0 && <em>{unreadAlertsCount}</em>}
              </button>
            )}

            <div className="profile-wrap">
              <button className="profile" onClick={() => setShowProfile(!showProfile)}>
                <span className="avatar">{currentUser.fullName.split(' ').map(n=>n[0]).join('').substring(0,2)}</span>
                <span>
                  <strong>{currentUser.fullName}</strong>
                  <small>{userRole} Access</small>
                </span>
                <ChevronDown size={15} />
              </button>
              {showProfile && (
                <div className="profile-menu">
                  <strong>{currentUser.fullName}</strong>
                  <span>{currentUser.email}</span>
                  <button onClick={() => { setModalType('changePassword'); setShowProfile(false) }}>
                    <Key size={14} /> Change Password
                  </button>
                  <button onClick={() => { setDarkMode(!darkMode); setShowProfile(false) }}>
                    {darkMode ? 'Light' : 'Dark'} Theme
                  </button>
                  <button onClick={handleLogout} className="red-text">
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-wrap">
          {activePage === 'Dashboard' && (
            <DashboardView
              summary={summary}
              vehicles={vehicles}
              alerts={alerts}
              userRole={userRole}
              onAddVehicle={() => setModalType('vehicle')}
              onResolveAlert={handleResolveAlert}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'Vehicles' && (
            <VehiclesView
              vehicles={vehicles}
              query={query}
              userRole={userRole}
              onAddVehicle={() => setModalType('vehicle')}
              onEditVehicle={(v) => { setSelectedVehicle(v); setModalType('editVehicle') }}
              onDeleteVehicle={handleDeleteVehicle}
              onViewDetails={handleViewVehicleDetails}
            />
          )}

          {activePage === 'Drivers' && (
            <DriversView
              drivers={drivers}
              query={query}
              userRole={userRole}
              onAddDriver={() => setModalType('driver')}
            />
          )}

          {activePage === 'Fuel logs' && (
            <FuelView
              fuelLogs={fuelLogs}
              query={query}
              userRole={userRole}
              onAddFuelLog={() => setModalType('fuel')}
            />
          )}

          {activePage === 'Maintenance' && (
            <MaintenanceView
              maintenance={maintenance}
              query={query}
              userRole={userRole}
              onAddMaintenance={() => setModalType('maintenance')}
            />
          )}

          {activePage === 'Documents' && (
            <DocumentsView
              documents={documents}
              query={query}
              userRole={userRole}
              onAddDocument={() => setModalType('document')}
            />
          )}

          {activePage === 'Tracking' && (
            <TrackingView tracking={tracking} />
          )}

          {activePage === 'Alerts' && (
            <AlertsView
              alerts={alerts}
              userRole={userRole}
              onResolveAlert={handleResolveAlert}
            />
          )}

          {activePage === 'Reports' && (
            <ReportsView
              vehicles={vehicles}
              drivers={drivers}
              fuelLogs={fuelLogs}
              maintenance={maintenance}
              documents={documents}
              alerts={alerts}
              downloadCSV={downloadCSV}
              printReportPDF={printReportPDF}
            />
          )}

          {activePage === 'Settings' && userRole === 'ADMIN' && (
            <SettingsView
              settings={settings}
              usersList={usersList}
              onAddUser={() => setModalType('user')}
              onDeleteUser={handleDeleteUser}
              onUpdateSettings={async (data) => {
                await api.updateSettings(data)
                setSettings(data)
                notify('System preferences updated')
              }}
            />
          )}
        </div>
      </main>

      {/* Global Vehicle Drawer & History Timeline */}
      {selectedVehicle && (
        <VehicleDrawer
          vehicle={selectedVehicle}
          history={vehicleHistory}
          onClose={() => setSelectedVehicle(null)}
        />
      )}

      {/* Global Modals */}
      {modalType === 'vehicle' && (
        <VehicleModal onClose={() => setModalType(null)} onSubmit={handleAddVehicle} />
      )}

      {modalType === 'editVehicle' && selectedVehicle && (
        <VehicleModal vehicle={selectedVehicle} onClose={() => setModalType(null)} onSubmit={(data) => handleUpdateVehicle(selectedVehicle.id, data)} />
      )}

      {modalType === 'driver' && (
        <DriverModal vehicles={vehicles} onClose={() => setModalType(null)} onSubmit={handleAddDriver} />
      )}

      {modalType === 'fuel' && (
        <FuelModal vehicles={vehicles} onClose={() => setModalType(null)} onSubmit={handleAddFuelLog} />
      )}

      {modalType === 'maintenance' && (
        <MaintenanceModal vehicles={vehicles} onClose={() => setModalType(null)} onSubmit={handleAddMaintenance} />
      )}

      {modalType === 'document' && (
        <DocumentModal vehicles={vehicles} onClose={() => setModalType(null)} onSubmit={handleAddDocument} />
      )}

      {modalType === 'user' && (
        <UserModal onClose={() => setModalType(null)} onSubmit={handleAddUser} />
      )}

      {modalType === 'changePassword' && (
        <ChangePasswordModal userId={currentUser.id} onClose={() => setModalType(null)} notify={notify} />
      )}

      {/* Live Toast Notification */}
      {notice && (
        <div className="toast">
          <CircleGauge size={17} />
          <span>{notice}</span>
        </div>
      )}
    </div>
  )
}

/* ==================== VEYRO SPLIT-PANEL LOGIN VIEW ==================== */
function LoginView({ onLogin, loading, notice }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')

  const handleDemoClick = (demoUser, demoPass) => {
    setUsername(demoUser)
    setPassword(demoPass)
    onLogin(demoUser, demoPass)
  }

  return (
    <div className="login-backdrop">
      <div className="veyro-shell">
        {/* LEFT PANEL */}
        <div className="veyro-left-panel">
          <div className="veyro-brand">
            <div className="veyro-brand-mark">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2L20 6V12C20 17 16.5 20.5 12 22C7.5 20.5 4 17 4 12V6L12 2Z" fill="#0F1B2D"/></svg>
            </div>
            <div className="veyro-brand-name">VEYRO</div>
          </div>

          <div className="veyro-route-wrap">
            <svg className="veyro-route-svg" viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg">
              <path id="routePath" className="veyro-route-path" fill="none" d="M20,180 C80,180 60,90 120,90 C180,90 160,30 230,30 C280,30 300,60 340,50"/>
              <path className="veyro-route-path-draw" fill="none" d="M20,180 C80,180 60,90 120,90 C180,90 160,30 230,30 C280,30 300,60 340,50"/>
              <circle className="veyro-waypoint" cx="20" cy="180" r="5"/>
              <circle className="veyro-waypoint" cx="120" cy="90" r="4"/>
              <circle className="veyro-waypoint" cx="230" cy="30" r="4"/>
              <circle className="veyro-waypoint active" cx="340" cy="50" r="6"/>
              <g className="veyro-truck-marker" style={{ offsetPath: `path("M20,180 C80,180 60,90 120,90 C180,90 160,30 230,30 C280,30 300,60 340,50")` }}>
                <circle r="9" fill="#0B1420" stroke="#F2A93B" strokeWidth="2"/>
                <path d="M-4,-3 h8 v6 h-8 z M2,-1.5 h3 l1.5,2 v2.5 h-4.5z" fill="#F2A93B" transform="scale(0.8)"/>
              </g>
            </svg>
          </div>

          <div className="veyro-headline">
            <p className="veyro-eyebrow">Fleet Intelligence Platform</p>
            <h1>Every vehicle, every route, one line of sight.</h1>
            <p>Veyro brings live tracking, dispatch, and compliance into a single command view — built for fleets that can't afford blind spots.</p>
            <div className="veyro-stat-row">
              <div className="veyro-stat"><b>2,400+</b><span>VEHICLES TRACKED</span></div>
              <div className="veyro-stat"><b>99.98%</b><span>UPTIME</span></div>
              <div className="veyro-stat"><b>12 SEC</b><span>AVG PING</span></div>
            </div>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="veyro-form-panel">
          <div className="veyro-form-top">
            <div className="veyro-lang">EN <ChevronDown size={14} /></div>
          </div>

          <div className="veyro-form-mid">
            {!showForgot ? (
              <form onSubmit={(e) => { e.preventDefault(); onLogin(username, password) }}>
                <h2>Sign in to Veyro</h2>
                <p>Welcome back. Enter your credentials to access your fleet dashboard.</p>

                <div className="veyro-field">
                  <label htmlFor="email">Email or username</label>
                  <div className="veyro-input-wrap">
                    <input
                      type="text"
                      id="email"
                      required
                      value={username}
                      onChange={(e)=>setUsername(e.target.value)}
                      placeholder="you@company.com or admin"
                    />
                  </div>
                </div>

                <div className="veyro-field">
                  <label htmlFor="password">Password</label>
                  <div className="veyro-input-wrap">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      required
                      value={password}
                      onChange={(e)=>setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="veyro-toggle-pw"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="veyro-row-between">
                  <label className="veyro-remember"><input type="checkbox" defaultChecked /> Remember me</label>
                  <button type="button" className="veyro-forgot" onClick={() => setShowForgot(true)}>Forgot password?</button>
                </div>

                <button type="submit" className="veyro-btn-primary" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); alert(`Password reset instructions sent to ${forgotEmail}`); setShowForgot(false) }}>
                <h2>Reset Password</h2>
                <p>Enter your work email address to receive reset instructions.</p>

                <div className="veyro-field">
                  <label>Work Email</label>
                  <div className="veyro-input-wrap">
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e)=>setForgotEmail(e.target.value)}
                      placeholder="name@company.com"
                    />
                  </div>
                </div>

                <div className="modal-actions" style={{ marginTop: '20px' }}>
                  <button type="button" className="secondary-button" onClick={() => setShowForgot(false)}>Back to Sign In</button>
                  <button type="submit" className="primary-button">Send Link</button>
                </div>
              </form>
            )}

            <div className="veyro-divider">or continue with</div>

            <div className="veyro-social-row">
              <button className="veyro-btn-social" type="button" onClick={() => handleDemoClick('admin', 'admin123')}>
                <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.28 1.48-1.13 2.73-2.4 3.58v2.98h3.88c2.27-2.09 3.54-5.17 3.54-8.8z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.92l-3.88-2.98c-1.08.72-2.45 1.15-4.05 1.15-3.11 0-5.75-2.1-6.69-4.92H1.3v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.31 14.33c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.68H1.3A11.94 11.94 0 000 12.05c0 1.94.46 3.77 1.3 5.37l4.01-3.09z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.3 6.68l4.01 3.09c.94-2.82 3.58-5.02 6.69-5.02z"/></svg>
                Google
              </button>
              <button className="veyro-btn-social" type="button" onClick={() => handleDemoClick('manager', 'manager123')}>
                <svg viewBox="0 0 24 24"><path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.25h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07z"/></svg>
                Facebook
              </button>
            </div>

            <div className="demo-shortcuts-box">
              <small>QUICK DEMO ACCESS</small>
              <div className="demo-buttons-row">
                <button type="button" onClick={() => handleDemoClick('admin', 'admin123')}>Admin Role</button>
                <button type="button" onClick={() => handleDemoClick('manager', 'manager123')}>Manager Role</button>
                <button type="button" onClick={() => handleDemoClick('viewer', 'viewer123')}>Viewer Role</button>
              </div>
            </div>

            <p className="veyro-signup-hint">New to Veyro? <a href="#" onClick={(e)=>{e.preventDefault(); alert('Please contact your system administrator to request access credentials.')}}>Request access</a></p>
          </div>
        </div>
      </div>

      {notice && (
        <div className="toast">
          <CircleGauge size={17} />
          <span>{notice}</span>
        </div>
      )}
    </div>
  )
}

/* ==================== DASHBOARD VIEW ==================== */
function DashboardView({ summary, vehicles, alerts, userRole, onAddVehicle, onResolveAlert, onNavigate }) {
  const total = summary?.totalVehicles || vehicles.length || 25
  const active = summary?.activeVehicles || vehicles.filter(v => v.status === 'ACTIVE').length || 20
  const maint = summary?.maintenanceVehicles || vehicles.filter(v => v.status === 'MAINTENANCE').length || 3
  const openAlertsList = alerts.filter(a => !a.resolved)

  const statusColors = ['#10b981', '#f59e0b', '#64748b']

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">LIVE EXECUTIVE DASHBOARD <span className="live-dot" /> DATABASE SYNCED</p>
          <h1>Fleet Operational Picture</h1>
          <p className="subheading">Real-time metrics, expense analytics, service alerts, and active vehicle status.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddVehicle}>
            <Plus size={17} /> Add vehicle
          </button>
        )}
      </div>

      <section className="kpi-grid">
        <Kpi icon={CarFront} label="Total Vehicles" value={total} trend={`${active} active`} detail="total registered" tone="blue" />
        <Kpi icon={Activity} label="Active Fleet" value={active} trend={`${Math.round((active/total)*100)}%`} detail="utilization rate" tone="green" />
        <Kpi icon={Wrench} label="In Maintenance" value={maint} trend={`${maint} active`} detail="service attention" tone="amber" />
        <Kpi icon={ShieldCheck} label="Critical Alerts" value={openAlertsList.filter(a=>a.priority==='CRITICAL').length} trend={`${openAlertsList.length} total`} detail="action required" tone="red" />
      </section>

      <section className="kpi-grid secondary-kpis">
        <Kpi icon={Fuel} label="Monthly Fuel Spend" value={formatINR(summary?.monthlyFuelExpense || 45600)} trend="+12.4%" detail="vs last month" tone="amber" />
        <Kpi icon={Wrench} label="Maintenance Spend" value={formatINR(summary?.monthlyMaintenanceExpense || 28500)} trend="-4.2%" detail="vs last month" tone="blue" />
        <Kpi icon={Clock} label="Upcoming Services" value={summary?.upcomingServices || 5} trend="Within 10 days" detail="scheduled tasks" tone="green" />
        <Kpi icon={FileText} label="Expiring Documents" value={summary?.expiringDocuments || 7} trend="Within 30 days" detail="compliance warning" tone="red" />
      </section>

      <div className="charts-grid-4">
        {/* Chart 1: Vehicle Status Breakdown (Pie) */}
        <section className="panel-card chart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">FLEET DISTRIBUTION</p>
              <h2>Vehicle Status</h2>
            </div>
          </div>
          <div className="chart-wrap-sm">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={summary?.vehicleStatusBreakdown || []} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={65} label>
                  {(summary?.vehicleStatusBreakdown || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={statusColors[index % statusColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Monthly Fuel Expense (Area) */}
        <section className="panel-card chart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">FUEL AUDIT</p>
              <h2>Monthly Fuel Spend</h2>
            </div>
          </div>
          <div className="chart-wrap-sm">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary?.fuelTrends || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150,150,150,0.15)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#8b929b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#8b929b' }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="amount" stroke="#f97316" fill="#f97316" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 3: Maintenance Cost Trends (Bar) */}
        <section className="panel-card chart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">SERVICE COST</p>
              <h2>Maintenance Expenses</h2>
            </div>
          </div>
          <div className="chart-wrap-sm">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.maintenanceTrends || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150,150,150,0.15)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#8b929b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#8b929b' }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 4: Fuel Consumption Liters (Bar) */}
        <section className="panel-card chart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">VOLUME PUMPED</p>
              <h2>Fuel Consumption (L)</h2>
            </div>
          </div>
          <div className="chart-wrap-sm">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.fuelTrends || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150,150,150,0.15)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#8b929b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#8b929b' }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }} />
                <Bar dataKey="liters" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="content-grid">
        <section className="panel-card alerts-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">SMART ALERTS FEED</p>
              <h2>Recent Priority Alerts <span className="count-badge">{openAlertsList.length}</span></h2>
            </div>
            <button className="text-button" onClick={() => onNavigate('Alerts')}>
              Alerts Center <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="alerts-list">
            {openAlertsList.slice(0, 4).map(alert => (
              <div key={alert.id} className="alert-item">
                <div className={`alert-icon ${alert.priority === 'CRITICAL' ? 'red' : alert.priority === 'WARNING' ? 'amber' : 'blue'}`}>
                  {alert.priority === 'CRITICAL' ? <AlertTriangle size={16} /> : alert.priority === 'WARNING' ? <Wrench size={16} /> : <Bell size={16} />}
                </div>
                <div className="alert-info">
                  <strong>{alert.title}</strong>
                  <span>{alert.description}</span>
                </div>
                {userRole !== 'VIEWER' && (
                  <button className="resolve-btn" onClick={() => onResolveAlert(alert.id)}>Resolve</button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card table-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">FLEET DIRECTORY</p>
              <h2>Active Fleet Snapshot</h2>
            </div>
            <button className="text-button" onClick={() => onNavigate('Vehicles')}>
              All Vehicles <ArrowUpRight size={14} />
            </button>
          </div>
          <VehicleTable vehicles={vehicles.slice(0, 4)} userRole={userRole} />
        </section>
      </div>
    </>
  )
}

/* ==================== VEHICLES VIEW & DETAILS ==================== */
function VehiclesView({ vehicles, query, userRole, onAddVehicle, onEditVehicle, onDeleteVehicle, onViewDetails }) {
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('number')

  const filtered = useMemo(() => {
    return vehicles
      .filter(v => {
        const matchesQuery = `${v.number} ${v.model} ${v.driver} ${v.owner}`.toLowerCase().includes(query.toLowerCase())
        const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter
        const matchesType = typeFilter === 'ALL' || v.type === typeFilter
        return matchesQuery && matchesStatus && matchesType
      })
      .sort((a, b) => {
        if (sortBy === 'number') return a.number.localeCompare(b.number)
        if (sortBy === 'odometer') return (b.odometer || 0) - (a.odometer || 0)
        if (sortBy === 'mileage') return (b.mileage || 0) - (a.mileage || 0)
        return 0
      })
  }, [vehicles, query, statusFilter, typeFilter, sortBy])

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / VEHICLES MODULE</p>
          <h1>Vehicle Management</h1>
          <p className="subheading">Filter, search, track odometer readings, inspect specifications, and view complete history timelines.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddVehicle}>
            <Plus size={17} /> Add vehicle
          </button>
        )}
      </div>

      <div className="module-summary toolbar-wrap">
        <div className="filter-tabs">
          {['ALL', 'ACTIVE', 'MAINTENANCE', 'INACTIVE'].map(status => (
            <button
              key={status}
              className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status} ({status === 'ALL' ? vehicles.length : vehicles.filter(v => v.status === status).length})
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <select className="select-button" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="ALL">All Vehicle Types</option>
            <option value="HEAVY_TRUCK">Heavy Truck</option>
            <option value="UTILITY">Utility</option>
            <option value="LIGHT_VAN">Light Van</option>
          </select>

          <select className="select-button" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="number">Sort by Reg #</option>
            <option value="odometer">Sort by Odometer (KM)</option>
            <option value="mileage">Sort by Efficiency</option>
          </select>
        </div>
      </div>

      <section className="panel-card table-panel">
        <VehicleTable
          vehicles={filtered}
          userRole={userRole}
          onEdit={onEditVehicle}
          onDelete={onDeleteVehicle}
          onViewDetails={onViewDetails}
        />
      </section>
    </>
  )
}

/* ==================== DRIVERS VIEW ==================== */
function DriversView({ drivers, query, userRole, onAddDriver }) {
  const filtered = drivers.filter(d => 
    `${d.name} ${d.licenseNumber} ${d.assignedVehicle} ${d.email}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / DRIVERS MODULE</p>
          <h1>Driver Management & Licensing</h1>
          <p className="subheading">Track driver profiles, license expiries (30-day smart warnings), contact info, and availability.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddDriver}>
            <Plus size={17} /> Add driver
          </button>
        )}
      </div>

      <div className="cards-grid">
        {filtered.map(driver => (
          <div key={driver.id} className="driver-card">
            <div className="driver-card-header">
              <div className="driver-avatar">{driver.name.split(' ').map(n=>n[0]).join('')}</div>
              <div>
                <h3>{driver.name}</h3>
                <p>{driver.licenseNumber} ({driver.licenseType})</p>
              </div>
              <span className={`status-badge ${driver.availability ? driver.availability.toLowerCase() : 'available'}`}>
                {driver.availability || 'AVAILABLE'}
              </span>
            </div>
            <div className="driver-card-body">
              <div><small>Email:</small> <span>{driver.email}</span></div>
              <div><small>Phone:</small> <span>{driver.phone}</span></div>
              <div><small>Assigned Vehicle:</small> <strong>{driver.assignedVehicle || 'Unassigned'}</strong></div>
              <div><small>Experience:</small> <span>{driver.experienceYears} Years</span></div>
              <div><small>License Expiry:</small> <span className="expiry-highlight">{driver.licenseExpiry}</span></div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ==================== MAINTENANCE VIEW ==================== */
function MaintenanceView({ maintenance, query, userRole, onAddMaintenance }) {
  const [tab, setTab] = useState('ALL')

  const filtered = maintenance.filter(m => {
    const matchesQuery = `${m.vehicleNumber} ${m.serviceType} ${m.vendor}`.toLowerCase().includes(query.toLowerCase())
    if (tab === 'UPCOMING') return matchesQuery && m.status === 'SCHEDULED'
    if (tab === 'OVERDUE') return matchesQuery && m.status === 'OVERDUE'
    if (tab === 'COMPLETED') return matchesQuery && m.status === 'COMPLETED'
    return matchesQuery
  })

  const totalCost = maintenance.reduce((acc, m) => acc + (m.cost || 0), 0)

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / SERVICE LEDGER</p>
          <h1>Maintenance Management</h1>
          <p className="subheading">Track service center jobs, periodic service categories, costs, and upcoming reminders.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddMaintenance}>
            <Plus size={17} /> Schedule service
          </button>
        )}
      </div>

      <div className="module-stats">
        <div className="stat-box">
          <small>Total Service Expenditure</small>
          <strong>{formatINR(totalCost)}</strong>
        </div>
        <div className="stat-box">
          <small>Overdue Services</small>
          <strong className="red-text">{maintenance.filter(m=>m.status==='OVERDUE').length} tasks</strong>
        </div>
        <div className="stat-box">
          <small>Scheduled Upcoming</small>
          <strong className="green-text">{maintenance.filter(m=>m.status==='SCHEDULED').length} tasks</strong>
        </div>
      </div>

      <div className="module-summary">
        <div className="filter-tabs">
          {['ALL', 'UPCOMING', 'OVERDUE', 'COMPLETED'].map(t => (
            <button key={t} className={`filter-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="cards-grid">
        {filtered.map(task => (
          <div key={task.id} className="maintenance-card">
            <div className="maint-header">
              <span className={`status-pill ${task.status.toLowerCase()}`}>{task.status}</span>
              <strong>{formatINR(task.cost)}</strong>
            </div>
            <h3>{task.serviceType}</h3>
            <p className="maint-vehicle"><CarFront size={15} /> {task.vehicleNumber} · Odometer: {task.odometerReading?.toLocaleString()} km</p>
            <div className="maint-details">
              <div><small>Vendor / Center:</small> {task.vendor} ({task.serviceCenter})</div>
              <div><small>Service Date:</small> {task.scheduledDate}</div>
              {task.notes && <div className="maint-notes">{task.notes}</div>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ==================== DOCUMENTS VAULT ==================== */
function DocumentsView({ documents, query, userRole, onAddDocument }) {
  const filtered = documents.filter(d => 
    `${d.title} ${d.vehicleNumber} ${d.docType} ${d.documentNumber}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / COMPLIANCE VAULT</p>
          <h1>Document Management</h1>
          <p className="subheading">Store RC, Insurance, PUC, Fitness, Permit, and License records with automated expiry alerts.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddDocument}>
            <Plus size={17} /> Upload document
          </button>
        )}
      </div>

      <div className="cards-grid">
        {filtered.map(doc => (
          <div key={doc.id} className="doc-card">
            <div className="doc-icon"><ShieldCheck size={24} /></div>
            <div className="doc-content">
              <span className={`status-badge ${doc.status.toLowerCase()}`}>{doc.status.replace('_', ' ')}</span>
              <h3>{doc.title}</h3>
              <p>Doc #: <strong>{doc.documentNumber}</strong></p>
              <p>Target: <strong>{doc.vehicleNumber}</strong></p>
              <small>Expires: {doc.expiryDate}</small>

              <div className="doc-actions">
                <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="secondary-button view-doc-btn">
                  <Eye size={14} /> View File
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ==================== FUEL & ANOMALY DETECTION ==================== */
function FuelView({ fuelLogs, query, userRole, onAddFuelLog }) {
  const filtered = fuelLogs.filter(f => 
    `${f.vehicleNumber} ${f.station} ${f.fuelType}`.toLowerCase().includes(query.toLowerCase())
  )

  const totalSpend = fuelLogs.reduce((sum, f) => sum + (f.cost || 0), 0)
  const totalVolume = fuelLogs.reduce((sum, f) => sum + (f.liters || 0), 0)
  const avgMileage = fuelLogs.length > 0 ? (fuelLogs.reduce((sum, f) => sum + (f.mileage || 0), 0) / fuelLogs.length).toFixed(1) : 10.0

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / FUEL LEDGER & AI ANOMALY DETECTION</p>
          <h1>Fuel & Mileage Analytics</h1>
          <p className="subheading">Track refuels, litres pumped, calculated distance efficiency, and abnormal consumption flags.</p>
        </div>
        {userRole !== 'VIEWER' && (
          <button className="primary-button" onClick={onAddFuelLog}>
            <Plus size={17} /> Log fuel refuel
          </button>
        )}
      </div>

      <div className="module-stats">
        <div className="stat-box">
          <small>Monthly Fuel Cost</small>
          <strong>{formatINR(totalSpend)}</strong>
        </div>
        <div className="stat-box">
          <small>Total Fuel Consumption</small>
          <strong>{totalVolume.toLocaleString()} Liters</strong>
        </div>
        <div className="stat-box">
          <small>Average Fleet Mileage</small>
          <strong>{avgMileage} km/L</strong>
        </div>
        <div className="stat-box">
          <small>Abnormal Fuel Anomalies</small>
          <strong className="red-text">{fuelLogs.filter(f=>f.anomaly).length} flagged</strong>
        </div>
      </div>

      <section className="panel-card table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Date</th>
                <th>Fuel Type</th>
                <th>Litres</th>
                <th>Price/L</th>
                <th>Total Spend</th>
                <th>Distance</th>
                <th>Mileage</th>
                <th>Normal Avg</th>
                <th>Anomaly Flag</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(log => (
                <tr key={log.id}>
                  <td><strong>{log.vehicleNumber}</strong></td>
                  <td>{log.date}</td>
                  <td><span className="type-badge">{log.fuelType}</span></td>
                  <td>{log.liters} L</td>
                  <td>₹{log.pricePerLitre}</td>
                  <td><strong>{formatINR(log.cost)}</strong></td>
                  <td>{log.distanceTravelled} km</td>
                  <td><strong>{log.mileage} km/L</strong></td>
                  <td>{log.normalAverageMileage} km/L</td>
                  <td>
                    {log.anomaly ? (
                      <span className="anomaly-pill red" title={`${log.anomalyPercentage}% efficiency drop`}>
                        <AlertTriangle size={12} /> -{log.anomalyPercentage}% Drop
                      </span>
                    ) : (
                      <span className="anomaly-pill green"><CheckCircle size={12} /> Normal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

/* ==================== TRACKING & GEOFENCING ==================== */
function TrackingView({ tracking = [] }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / GPS ADAPTER STATUS</p>
          <h1>Real-Time Vehicle Tracking</h1>
          <p className="subheading">Hardware telemetry monitor and OBD-II / Webhook API integration manager.</p>
        </div>
      </div>

      <div className="gps-standby-banner">
        <div className="gps-banner-icon"><Navigation size={32} /></div>
        <div className="gps-banner-text">
          <h3>GPS Hardware Integration Not Configured (Standby Mode)</h3>
          <p>
            Real-time live map streaming requires a physical OBD-II / Telematics GPS adapter or active Webhook API integration.
            Per system directives, simulated/fake GPS points are disabled.
          </p>
          <div className="gps-setup-steps">
            <strong>Integration Requirements: ({tracking.length} devices pending)</strong>
            <ul>
              <li>1. Attach OBD-II Telematics GPS hardware to fleet vehicles</li>
              <li>2. Configure GPS Provider API Webhook URL: <code>http://localhost:8080/api/tracking/stream</code></li>
              <li>3. Enable GPS Telemetry in System Settings</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}

/* ==================== SMART ALERTS CENTER ==================== */
function AlertsView({ alerts, userRole, onResolveAlert }) {
  const [filter, setFilter] = useState('ALL')

  const filtered = alerts.filter(a => {
    if (filter === 'CRITICAL') return a.priority === 'CRITICAL' && !a.resolved
    if (filter === 'WARNING') return a.priority === 'WARNING' && !a.resolved
    if (filter === 'RESOLVED') return a.resolved
    return true
  })

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / SMART ALERTS ENGINE</p>
          <h1>Centralized Alerts Center</h1>
          <p className="subheading">Prioritized alerts automatically evaluated for insurance, PUC, RC, service intervals, and fuel anomalies.</p>
        </div>
      </div>

      <div className="module-summary">
        <div className="filter-tabs">
          {['ALL', 'CRITICAL', 'WARNING', 'RESOLVED'].map(tab => (
            <button
              key={tab}
              className={`filter-tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab} ({tab === 'ALL' ? alerts.length : tab === 'CRITICAL' ? alerts.filter(a=>a.priority==='CRITICAL'&&!a.resolved).length : tab === 'WARNING' ? alerts.filter(a=>a.priority==='WARNING'&&!a.resolved).length : alerts.filter(a=>a.resolved).length})
            </button>
          ))}
        </div>
      </div>

      <div className="alerts-full-list">
        {filtered.map(alert => (
          <div key={alert.id} className={`alert-card ${alert.resolved ? 'resolved' : alert.priority.toLowerCase()}`}>
            <div className="alert-card-left">
              <div className={`alert-badge ${alert.priority.toLowerCase()}`}>
                {alert.priority === 'CRITICAL' ? '🔴 CRITICAL' : alert.priority === 'WARNING' ? '🟠 WARNING' : '🟢 INFO'}
              </div>
              <div>
                <h3>{alert.title}</h3>
                <p>{alert.description}</p>
                <small>Created: {alert.dateCreated} · Target: {alert.target}</small>
              </div>
            </div>
            <div className="alert-card-right">
              {alert.resolved ? (
                <span className="green-text"><CheckCircle size={16} /> Resolved</span>
              ) : (
                userRole !== 'VIEWER' && (
                  <button className="primary-button resolve-action-btn" onClick={() => onResolveAlert(alert.id)}>
                    Mark Resolved
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ==================== REPORTS MODULE ==================== */
function ReportsView({ vehicles, drivers, fuelLogs, maintenance, documents, alerts, downloadCSV, printReportPDF }) {
  const [selectedReport, setSelectedReport] = useState('vehicles')

  const getCurrentReportData = () => {
    if (selectedReport === 'vehicles') {
      return {
        title: 'Vehicle Directory Report',
        headers: ['ID', 'Reg Number', 'Model', 'Type', 'Driver', 'Status', 'Odometer', 'Next Service'],
        rows: vehicles.map(v => [v.id, v.number, v.model, v.type, v.driver, v.status, `${v.odometer?.toLocaleString()} km`, v.nextService])
      }
    } else if (selectedReport === 'drivers') {
      return {
        title: 'Driver Roster Report',
        headers: ['ID', 'Name', 'License Number', 'Phone', 'Assigned Vehicle', 'Status'],
        rows: drivers.map(d => [d.id, d.name, d.licenseNumber, d.phone, d.assignedVehicle, d.status])
      }
    } else if (selectedReport === 'fuel') {
      return {
        title: 'Fuel & Mileage Audit Report',
        headers: ['ID', 'Vehicle Number', 'Date', 'Litres', 'Total Spend', 'Mileage', 'Anomaly Flag'],
        rows: fuelLogs.map(f => [f.id, f.vehicleNumber, f.date, `${f.liters} L`, formatINR(f.cost), `${f.mileage} km/L`, f.anomaly ? 'HIGH ANOMALY' : 'NORMAL'])
      }
    } else if (selectedReport === 'maintenance') {
      return {
        title: 'Maintenance Expenditure Report',
        headers: ['ID', 'Vehicle Number', 'Service Type', 'Date', 'Cost', 'Vendor'],
        rows: maintenance.map(m => [m.id, m.vehicleNumber, m.serviceType, m.scheduledDate, formatINR(m.cost), m.vendor])
      }
    } else if (selectedReport === 'documents') {
      return {
        title: 'Document Compliance Expiry Report',
        headers: ['ID', 'Document Title', 'Vehicle/Target', 'Doc Type', 'Doc Number', 'Expiry Date', 'Status'],
        rows: documents.map(d => [d.id, d.title, d.vehicleNumber, d.docType, d.documentNumber, d.expiryDate, d.status])
      }
    } else {
      return {
        title: 'Alerts Audit Trail Report',
        headers: ['ID', 'Priority', 'Title', 'Description', 'Target', 'Status'],
        rows: alerts.map(a => [a.id, a.priority, a.title, a.description, a.target, a.resolved ? 'RESOLVED' : 'UNRESOLVED'])
      }
    }
  }

  const { title, headers, rows } = getCurrentReportData()

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / MULTI-FORMAT REPORT ENGINE</p>
          <h1>Reports & Analytics Center</h1>
          <p className="subheading">Generate, preview, print PDF, and export CSV/Excel operational reports directly from live database records.</p>
        </div>
        <div className="report-action-buttons">
          <button className="secondary-button" onClick={() => printReportPDF(title, headers, rows)}>
            <Printer size={16} /> Print / Export PDF
          </button>
          <button className="primary-button" onClick={() => downloadCSV(`${selectedReport}_report.csv`, headers, rows)}>
            <Download size={16} /> Export CSV / Excel
          </button>
        </div>
      </div>

      <div className="module-summary">
        <div className="filter-tabs">
          {[
            { id: 'vehicles', label: 'Vehicle Directory' },
            { id: 'drivers', label: 'Driver Roster' },
            { id: 'fuel', label: 'Fuel & Mileage' },
            { id: 'maintenance', label: 'Maintenance Ledger' },
            { id: 'documents', label: 'Document Expiry' },
            { id: 'alerts', label: 'Alerts Trail' }
          ].map(r => (
            <button key={r.id} className={`filter-tab ${selectedReport === r.id ? 'active' : ''}`} onClick={() => setSelectedReport(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <section className="panel-card table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {headers.map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

/* ==================== SETTINGS VIEW ==================== */
function SettingsView({ settings, usersList, onAddUser, onDeleteUser, onUpdateSettings }) {
  const [formData, setFormData] = useState({
    companyName: settings?.companyName || 'Veyro Logistics Hub',
    alertThresholdDays: settings?.alertThresholdDays || 30,
    serviceReminderDays: settings?.serviceReminderDays || 10,
    fuelAnomalyThresholdPercent: settings?.fuelAnomalyThresholdPercent || 20
  })

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VEYRO / SYSTEM PREFERENCES & USER MANAGEMENT</p>
          <h1>System Settings & Thresholds</h1>
          <p className="subheading">Configure alert threshold parameters, company profile info, and manage user roles.</p>
        </div>
      </div>

      <div className="content-grid">
        <section className="panel-card">
          <div className="panel-heading">
            <h2>Threshold Configuration</h2>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); onUpdateSettings(formData) }}>
            <div className="form-group">
              <label>Company Name</label>
              <input value={formData.companyName} onChange={(e)=>setFormData({...formData, companyName: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Document Alert Days</label>
                <input type="number" value={formData.alertThresholdDays} onChange={(e)=>setFormData({...formData, alertThresholdDays: parseInt(e.target.value)})} />
              </div>
              <div className="form-group">
                <label>Fuel Anomaly Drop (%)</label>
                <input type="number" value={formData.fuelAnomalyThresholdPercent} onChange={(e)=>setFormData({...formData, fuelAnomalyThresholdPercent: parseFloat(e.target.value)})} />
              </div>
            </div>
            <button type="submit" className="primary-button">Save Preferences</button>
          </form>
        </section>

        <section className="panel-card">
          <div className="panel-heading">
            <h2>User Access Management (RBAC)</h2>
            <button className="primary-button" onClick={onAddUser}><UserPlus size={15} /> Add User</button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id}>
                    <td><strong>{u.username}</strong><small>{u.fullName}</small></td>
                    <td><span className="role-tag">{u.role}</span></td>
                    <td>
                      <button className="icon-button red" onClick={() => onDeleteUser(u.id)} title="Delete user">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

/* ==================== REUSABLE COMPONENTS & DRAWERS ==================== */
function Kpi({ icon: Icon, label, value, trend, detail, tone }) {
  return (
    <div className="kpi-card">
      <div className={`kpi-icon ${tone}`}><Icon size={18} /></div>
      <p>{label}</p>
      <strong>{value}</strong>
      <div>
        <span className={`trend ${tone}`}>{trend}</span>
        <small>{detail}</small>
      </div>
    </div>
  )
}

function VehicleTable({ vehicles: rows, userRole, onEdit, onDelete, onViewDetails }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Type</th>
            <th>Owner</th>
            <th>Driver</th>
            <th>Status</th>
            <th>Odometer</th>
            <th>Next Service</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((vehicle) => (
            <tr key={vehicle.id || vehicle.number}>
              <td>
                <div className="vehicle-cell">
                  <span className="vehicle-thumb"><CarFront size={17} /></span>
                  <span>
                    <strong>{vehicle.number}</strong>
                    <small>{vehicle.model}</small>
                  </span>
                </div>
              </td>
              <td><span className="type-badge">{vehicle.type || 'UTILITY'}</span></td>
              <td>{vehicle.owner || 'Veyro Fleet LLC'}</td>
              <td>{vehicle.driver}</td>
              <td>
                <span className={`status ${(vehicle.status || 'ACTIVE').toLowerCase()}`}>
                  <i />{vehicle.status}
                </span>
              </td>
              <td>{vehicle.odometer?.toLocaleString()} km</td>
              <td>{vehicle.nextService || '2026-10-15'}</td>
              <td>
                <div className="action-row">
                  {onViewDetails && (
                    <button className="icon-button" onClick={() => onViewDetails(vehicle)} title="View Vehicle History">
                      <Eye size={15} />
                    </button>
                  )}
                  {userRole !== 'VIEWER' && onEdit && (
                    <button className="icon-button" onClick={() => onEdit(vehicle)} title="Edit vehicle">
                      <Settings size={15} />
                    </button>
                  )}
                  {userRole === 'ADMIN' && onDelete && (
                    <button className="icon-button red" onClick={() => onDelete(vehicle.id)} title="Delete vehicle">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* Vehicle Drawer & History Timeline */
function VehicleDrawer({ vehicle, history, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box vehicle-drawer">
        <div className="modal-header">
          <div>
            <h2>{vehicle.number}</h2>
            <p className="drawer-subtitle">{vehicle.model} · Owner: {vehicle.owner}</p>
          </div>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="drawer-body">
          <div className="drawer-grid">
            <div><small>Registration Date:</small> <strong>{vehicle.registrationDate}</strong></div>
            <div><small>Purchase Date:</small> <strong>{vehicle.purchaseDate}</strong></div>
            <div><small>Current Odometer:</small> <strong>{vehicle.odometer?.toLocaleString()} km</strong></div>
            <div><small>Driver:</small> <strong>{vehicle.driver}</strong></div>
            <div><small>Insurance Expiry:</small> <span>{vehicle.insuranceExpiry}</span></div>
            <div><small>PUC Expiry:</small> <span>{vehicle.pucExpiry}</span></div>
            <div><small>Last Service:</small> <span>{vehicle.lastService}</span></div>
            <div><small>Next Service:</small> <span>{vehicle.nextService}</span></div>
          </div>

          <div className="history-section">
            <h3>Chronological History Timeline</h3>
            <div className="timeline">
              {history.map(item => (
                <div key={item.id} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                    <small>{item.timestamp} · By {item.performedBy}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* Modals */
function VehicleModal({ vehicle, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    number: vehicle?.number || '',
    model: vehicle?.model || '',
    type: vehicle?.type || 'HEAVY_TRUCK',
    owner: vehicle?.owner || 'Veyro Logistics',
    driver: vehicle?.driver || 'Unassigned',
    status: vehicle?.status || 'ACTIVE',
    purchaseDate: vehicle?.purchaseDate || '2025-01-01',
    registrationDate: vehicle?.registrationDate || '2025-01-05',
    odometer: vehicle?.odometer || 50000,
    insuranceExpiry: vehicle?.insuranceExpiry || '2027-01-01',
    pucExpiry: vehicle?.pucExpiry || '2027-01-01',
    lastService: vehicle?.lastService || '2026-05-01',
    nextService: vehicle?.nextService || '2026-11-01'
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>{vehicle ? 'Edit Vehicle Specs' : 'Add New Vehicle'}</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Registration Number</label>
            <input required value={formData.number} onChange={(e)=>setFormData({...formData, number: e.target.value})} placeholder="e.g. TN 38 AB 1234" />
          </div>
          <div className="form-group">
            <label>Vehicle Model</label>
            <input required value={formData.model} onChange={(e)=>setFormData({...formData, model: e.target.value})} placeholder="e.g. Tata Prima 5530" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Vehicle Type</label>
              <select value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value})}>
                <option value="HEAVY_TRUCK">Heavy Truck</option>
                <option value="UTILITY">Utility</option>
                <option value="LIGHT_VAN">Light Van</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={formData.status} onChange={(e)=>setFormData({...formData, status: e.target.value})}>
                <option value="ACTIVE">Active</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Current Odometer (KM)</label>
              <input type="number" required value={formData.odometer} onChange={(e)=>setFormData({...formData, odometer: parseInt(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Assigned Driver</label>
              <input value={formData.driver} onChange={(e)=>setFormData({...formData, driver: e.target.value})} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save Vehicle</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DriverModal({ vehicles, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: 'Chennai Depot',
    licenseNumber: '',
    licenseType: 'Heavy Commercial',
    licenseExpiry: '2028-06-30',
    assignedVehicle: vehicles[0]?.number || 'Unassigned',
    experienceYears: 5
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Add New Driver</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Full Name</label>
            <input required value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} placeholder="Driver full name" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" required value={formData.email} onChange={(e)=>setFormData({...formData, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input required value={formData.phone} onChange={(e)=>setFormData({...formData, phone: e.target.value})} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>License Number</label>
              <input required value={formData.licenseNumber} onChange={(e)=>setFormData({...formData, licenseNumber: e.target.value})} />
            </div>
            <div className="form-group">
              <label>License Expiry</label>
              <input type="date" required value={formData.licenseExpiry} onChange={(e)=>setFormData({...formData, licenseExpiry: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label>Assigned Vehicle</label>
            <select value={formData.assignedVehicle} onChange={(e)=>setFormData({...formData, assignedVehicle: e.target.value})}>
              <option value="Unassigned">Unassigned</option>
              {vehicles.map(v => <option key={v.id||v.number} value={v.number}>{v.number} ({v.model})</option>)}
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save Driver</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function FuelModal({ vehicles, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    vehicleNumber: vehicles[0]?.number || 'TN 38 AB 1234',
    date: '2026-08-20',
    fuelType: 'DIESEL',
    liters: 100,
    pricePerLitre: 95,
    previousOdometer: 124000,
    odometer: 124500,
    normalAverageMileage: 8.5,
    station: 'Indian Oil Koyambedu'
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Record Fuel Refuel</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Vehicle</label>
            <select value={formData.vehicleNumber} onChange={(e)=>setFormData({...formData, vehicleNumber: e.target.value})}>
              {vehicles.map(v => <option key={v.id||v.number} value={v.number}>{v.number} - {v.model}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Litres Pumped</label>
              <input type="number" required value={formData.liters} onChange={(e)=>setFormData({...formData, liters: parseFloat(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Price Per Litre (₹)</label>
              <input type="number" required value={formData.pricePerLitre} onChange={(e)=>setFormData({...formData, pricePerLitre: parseFloat(e.target.value)})} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Previous Odometer</label>
              <input type="number" required value={formData.previousOdometer} onChange={(e)=>setFormData({...formData, previousOdometer: parseInt(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Current Odometer</label>
              <input type="number" required value={formData.odometer} onChange={(e)=>setFormData({...formData, odometer: parseInt(e.target.value)})} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Record Refuel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function MaintenanceModal({ vehicles, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    vehicleNumber: vehicles[0]?.number || 'TN 38 AB 1234',
    category: 'GENERAL_SERVICE',
    serviceType: 'Engine Check & Periodic Service',
    scheduledDate: '2026-08-25',
    odometerReading: 125000,
    cost: 8500,
    vendor: 'TVS Auto Care',
    serviceCenter: 'Chennai Main Service Station',
    notes: 'Periodic maintenance'
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Schedule Maintenance Task</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Vehicle</label>
            <select value={formData.vehicleNumber} onChange={(e)=>setFormData({...formData, vehicleNumber: e.target.value})}>
              {vehicles.map(v => <option key={v.id||v.number} value={v.number}>{v.number} - {v.model}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Service Description</label>
            <input required value={formData.serviceType} onChange={(e)=>setFormData({...formData, serviceType: e.target.value})} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Scheduled Date</label>
              <input type="date" required value={formData.scheduledDate} onChange={(e)=>setFormData({...formData, scheduledDate: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Estimated Cost (₹)</label>
              <input type="number" required value={formData.cost} onChange={(e)=>setFormData({...formData, cost: parseFloat(e.target.value)})} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Schedule Task</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DocumentModal({ vehicles, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    vehicleNumber: vehicles[0]?.number || 'TN 38 AB 1234',
    docType: 'INSURANCE',
    documentNumber: 'POL-881920',
    issueDate: '2025-08-20',
    expiryDate: '2026-08-20',
    status: 'VALID'
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Upload Compliance Document</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Document Title</label>
            <input required value={formData.title} onChange={(e)=>setFormData({...formData, title: e.target.value})} placeholder="e.g. Commercial Insurance Policy" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Document Type</label>
              <select value={formData.docType} onChange={(e)=>setFormData({...formData, docType: e.target.value})}>
                <option value="RC">Registration (RC)</option>
                <option value="INSURANCE">Insurance</option>
                <option value="PUC_CERTIFICATE">PUC Certificate</option>
                <option value="PERMIT">Permit</option>
                <option value="FITNESS_CERTIFICATE">Fitness Certificate</option>
                <option value="DRIVER_LICENSE">Driver License</option>
              </select>
            </div>
            <div className="form-group">
              <label>Document Number</label>
              <input required value={formData.documentNumber} onChange={(e)=>setFormData({...formData, documentNumber: e.target.value})} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Issue Date</label>
              <input type="date" required value={formData.issueDate} onChange={(e)=>setFormData({...formData, issueDate: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Expiry Date</label>
              <input type="date" required value={formData.expiryDate} onChange={(e)=>setFormData({...formData, expiryDate: e.target.value})} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Upload Document</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function UserModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    username: '',
    password: 'user123',
    fullName: '',
    email: '',
    role: 'MANAGER'
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Create User Account (RBAC)</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="form-group">
            <label>Full Name</label>
            <input required value={formData.fullName} onChange={(e)=>setFormData({...formData, fullName: e.target.value})} placeholder="e.g. Suresh Kumar" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Username</label>
              <input required value={formData.username} onChange={(e)=>setFormData({...formData, username: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={formData.role} onChange={(e)=>setFormData({...formData, role: e.target.value})}>
                <option value="ADMIN">Admin (Full Access)</option>
                <option value="MANAGER">Manager (Ops Access)</option>
                <option value="VIEWER">Viewer (Read Only)</option>
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Create User</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ChangePasswordModal({ userId, onClose, notify }) {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Change Password</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={async (e) => {
          e.preventDefault()
          try {
            await api.changePassword(userId, oldPassword, newPassword)
            notify('Password changed successfully!')
            onClose()
          } catch (err) {
            notify(err.message || 'Failed to change password')
          }
        }}>
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" required value={oldPassword} onChange={(e)=>setOldPassword(e.target.value)} />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" required value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Update Password</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default App
