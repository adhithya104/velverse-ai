import { useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Dashboard.css'

const SQUADS = [
  { icon:'fa-cubes',        name:'Software Dev',     color:'#00f5c4', to:'/squads/software', tasks:12, active:true },
  { icon:'fa-globe',        name:'Web Dev',           color:'#7c5cfc', to:'/squads/web',      tasks:8,  active:true },
  { icon:'fa-paint-brush',  name:'UI/UX Design',      color:'#ff6b6b', to:'/squads/uiux',     tasks:5,  active:true },
  { icon:'fa-bullseye',     name:'Digital Marketing', color:'#fbbf24', to:'/squads/marketing',tasks:3,  active:false },
  { icon:'fa-chart-pie',    name:'Data Analysis',     color:'#10b981', to:'/squads/data',     tasks:7,  active:true },
]
const ACTIVITY = [
  { squad:'Software Dev',    task:'Build REST API for auth module',        status:'Completed',   time:'2h ago' },
  { squad:'UI/UX Design',    task:'Redesign onboarding flow v3',           status:'In Progress', time:'4h ago' },
  { squad:'Web Dev',         task:'Integrate Razorpay checkout',           status:'Completed',   time:'1d ago' },
  { squad:'Data Analysis',   task:'Q1 revenue insights report',            status:'In Review',   time:'1d ago' },
  { squad:'Digital Mktg',    task:'SEO audit & keyword mapping',           status:'Queued',      time:'2d ago' },
]
const STATUS_CLS = { 'Completed':'badge-green','In Progress':'badge-purple','In Review':'badge-gold','Queued':'badge-blue' }

const NAV = [
  { section:'Main' },
  { label:'Overview',   icon:'fa-th-large',     to:'/dashboard' },
  { label:'AI Squads',  icon:'fa-users',         to:'/squads/software', badge:'5' },
  { label:'Projects',   icon:'fa-folder-open',   to:'#' },
  { section:'Account' },
  { label:'Pricing',    icon:'fa-tag',           to:'/pricing' },
  { label:'Billing',    icon:'fa-credit-card',   to:'/billing' },
  { section:'Explore' },
  { label:'Community',  icon:'fa-comments',      to:'/community' },
  { label:'Stories',    icon:'fa-star',          to:'/success-stories' },
  { label:'Back to Site',icon:'fa-home',         to:'/' },
]

export default function Dashboard() {
  const { user, logout, isLoggedIn } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  useEffect(() => { if (!isLoggedIn) navigate('/login') }, [isLoggedIn])

  return (
    <div className="dash-layout">
      {/* ── Sidebar ── */}
      <aside className="dash-sidebar">
        <Link to="/" className="ds-logo">
          <div className="ds-logo-mark"><i className="fas fa-robot" /></div>
          VELVERSE AI
        </Link>
        <nav className="ds-nav">
          {NAV.map((item, i) =>
            item.section ? (
              <div key={i} className="ds-nav-section">{item.section}</div>
            ) : (
              <Link key={i} to={item.to}
                className={`ds-nav-link${location.pathname === item.to ? ' active' : ''}`}>
                <i className={`fas ${item.icon}`} />
                {item.label}
                {item.badge && <span className="ds-badge">{item.badge}</span>}
              </Link>
            )
          )}
        </nav>
        <div className="ds-bottom">
          <div className="ds-user">
            <div className="ds-avatar">{(user?.name?.[0] || 'U').toUpperCase()}</div>
            <div>
              <div className="ds-user-name">{user?.name || 'User'}</div>
              <div className="ds-user-plan">{user?.plan || 'Pro'} Plan</div>
            </div>
          </div>
          <button className="ds-nav-link" style={{background:'none',border:'none',width:'100%',cursor:'pointer',color:'#ff6b6b'}}
            onClick={() => { logout(); navigate('/') }}>
            <i className="fas fa-sign-out-alt" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <div className="dash-greeting">Welcome back, {user?.name?.split(' ')[0] || 'User'} 👋</div>
            <div className="dash-subline">All 5 AI squads are online. Ready for new tasks.</div>
          </div>
          <Link to="/squads/software" className="btn-primary">
            <i className="fas fa-plus" /> New Project
          </Link>
        </div>

        {/* Stats */}
        <div className="dash-section-label">Overview</div>
        <div className="dash-stats">
          {[
            { icon:'fa-rocket',    color:'#00f5c4', num:'28',    label:'Projects Done' },
            { icon:'fa-bolt',      color:'#7c5cfc', num:'35',    label:'Active Tasks' },
            { icon:'fa-users',     color:'#10b981', num:'5 / 5', label:'Squads Online' },
            { icon:'fa-shield-alt',color:'#fbbf24', num:'99.9%', label:'Uptime SLA' },
          ].map(s => (
            <div className="ds-stat" key={s.label}>
              <div className="ds-stat-icon" style={{color:s.color,background:`${s.color}15`}}>
                <i className={`fas ${s.icon}`} />
              </div>
              <div className="ds-stat-num">{s.num}</div>
              <div className="ds-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* AI Squads */}
        <div className="dash-section-label">AI Squads</div>
        <div className="dash-squads-list">
          {SQUADS.map(s => (
            <Link to={s.to} key={s.name} className="ds-squad-row">
              <div className="ds-squad-icon" style={{color:s.color,background:`${s.color}18`}}>
                <i className={`fas ${s.icon}`} />
              </div>
              <div>
                <div className="ds-squad-name">{s.name}</div>
                <div className="ds-squad-meta">{s.tasks} tasks queued</div>
              </div>
              <div className="ds-squad-status" style={{color: s.active ? '#10b981':'#7a8db5'}}>
                <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor',display:'inline-block'}} />
                {s.active ? 'Active' : 'Standby'}
              </div>
              <i className="fas fa-arrow-right" style={{color:'var(--muted)',fontSize:'0.82rem',marginLeft:'1rem'}} />
            </Link>
          ))}
        </div>

        {/* Activity */}
        <div className="dash-section-label">Recent Activity</div>
        <div className="dash-table">
          <div className="dt-head"><span>Squad</span><span>Task</span><span>Status</span><span>Time</span></div>
          {ACTIVITY.map((r, i) => (
            <div className="dt-row" key={i}>
              <span className="dt-squad-name">{r.squad}</span>
              <span className="dt-task-txt">{r.task}</span>
              <span><span className={`badge ${STATUS_CLS[r.status] || 'badge-blue'}`}>{r.status}</span></span>
              <span className="dt-time">{r.time}</span>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="dash-section-label">Quick Actions</div>
        <div className="dash-quick-actions">
          {[
            { icon:'fa-code',        color:'#00f5c4', label:'Start Dev Task',     sub:'Software squad',  to:'/squads/software' },
            { icon:'fa-paint-brush', color:'#ff6b6b', label:'Request Design',     sub:'UI/UX squad',     to:'/squads/uiux' },
            { icon:'fa-chart-bar',   color:'#10b981', label:'Run Data Analysis',  sub:'Data squad',      to:'/squads/data' },
            { icon:'fa-arrow-up',    color:'#fbbf24', label:'Upgrade Plan',       sub:'See all plans',   to:'/pricing' },
          ].map(a => (
            <Link to={a.to} key={a.label} className="dqa-btn" style={{'--c':a.color}}>
              <div className="dqa-icon" style={{color:a.color,background:`${a.color}18`}}>
                <i className={`fas ${a.icon}`} />
              </div>
              <div className="dqa-label">{a.label}</div>
              <div className="dqa-sub">{a.sub}</div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
