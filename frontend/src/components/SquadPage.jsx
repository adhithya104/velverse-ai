import { useState, useRef, useEffect } from 'react'
import { FLOWISE_ENDPOINTS } from '../context/AuthContext'
import '../styles/Squad.css'

const INITIAL_MSGS = (name) => [
  { role:'agent', text:`Hello! I'm your ${name} AI agent. Describe your project or task and I'll get started right away.`, time:'Just now' },
]

// Fallback replies when Flowise API is not configured
const FALLBACK_REPLIES = [
  "Great task! I'm analyzing the requirements and breaking them down into actionable subtasks.",
  "Understood. I'll begin generating the solution. This typically takes 30–60 seconds for complex requests.",
  "I've processed your request. Working on deliverables now — I'll update the output panel when ready.",
  "Excellent! Breaking this into phases: requirements analysis → architecture design → implementation → testing.",
  "On it! I'm coordinating with other squads if needed. You'll see output files appear in the panel shortly.",
]

// Fix 5: Call Flowise API endpoint; fall back to static replies if not configured
async function callFlowiseAPI(endpoint, question) {
  if (!endpoint || endpoint.includes('REPLACE_')) {
    // Not yet configured — simulate response
    await new Promise(r => setTimeout(r, 1200 + Math.random() * 600))
    return FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)]
  }
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    // Flowise returns { text: "..." } or { answer: "..." }
    return data.text || data.answer || data.response || 'Task received. Processing...'
  } catch (err) {
    console.warn('[Velverse] Flowise API error, using fallback:', err.message)
    return FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)]
  }
}

export default function SquadPage({ name, desc, icon, color = 'var(--accent)', squadKey, taskTypes, outputs }) {
  const [messages,  setMessages]  = useState(INITIAL_MSGS(name))
  const [input,     setInput]     = useState('')
  const [typing,    setTyping]    = useState(false)
  const [formData,  setFormData]  = useState({ taskType:'', priority:'medium', deadline:'', notes:'' })
  const [submitted, setSubmitted] = useState(false)
  const [apiStatus, setApiStatus] = useState(null) // 'ok'|'fallback'|null
  const messagesEndRef = useRef(null)

  const endpoint = squadKey ? FLOWISE_ENDPOINTS[squadKey] : null
  const isConfigured = endpoint && !endpoint.includes('REPLACE_')

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages, typing])

  const sendMsg = async () => {
    if (!input.trim()) return
    const text = input.trim()
    setInput('')
    setMessages(m => [...m, {
      role:'user', text,
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    }])
    setTyping(true)
    const reply = await callFlowiseAPI(endpoint, text)
    setTyping(false)
    setApiStatus(isConfigured ? 'ok' : 'fallback')
    setMessages(m => [...m, {
      role:'agent', text: reply,
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    }])
  }

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg() }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.taskType) return
    const taskText = `Task: ${formData.taskType}. Priority: ${formData.priority}. ${formData.notes ? 'Notes: ' + formData.notes : ''}`
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
    setFormData({ taskType:'', priority:'medium', deadline:'', notes:'' })
    setMessages(m => [...m, {
      role:'user', text: taskText,
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    }])
    setTyping(true)
    const reply = await callFlowiseAPI(endpoint, taskText)
    setTyping(false)
    setMessages(m => [...m, {
      role:'agent', text: reply,
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    }])
  }

  return (
    <div className="squad-page">
      <div className="bg-grid" />

      {/* Hero */}
      <div className="squad-hero">
        <div className="container">
          <div className="squad-hero-inner">
            <div>
              <div className="squad-hero-icon" style={{background:'var(--accent-bg)',color:'var(--accent)'}}>
                <i className={`fas ${icon}`} />
              </div>
              <h1 className="squad-hero-title">{name}</h1>
              <p className="squad-hero-sub">{desc}</p>
              <div className="squad-status-row">
                <span className="status-dot" />
                <span style={{color:'var(--success)',fontSize:'0.8rem',fontWeight:600}}>Agent Online</span>
                {/* Fix 5: Show API status */}
                {isConfigured ? (
                  <span className="badge badge-green">Flowise API Connected</span>
                ) : (
                  <span className="badge badge-amber">API Endpoint Not Configured</span>
                )}
              </div>
              {/* Show configured endpoint (truncated) */}
              {endpoint && (
                <div className="squad-endpoint-info">
                  <i className="fas fa-link" />
                  <span className="sep-url">
                    {isConfigured
                      ? endpoint.replace('https://cloud.flowiseai.com', '…flowiseai.com')
                      : 'Set endpoint in AuthContext.jsx → FLOWISE_ENDPOINTS.' + squadKey}
                  </span>
                </div>
              )}
            </div>
            <div style={{display:'flex',gap:'0.8rem',flexWrap:'wrap'}}>
              <a href="#chat" className="btn-primary"><i className="fas fa-comments" /> Open Chat</a>
              <a href="#task" className="btn-ghost"><i className="fas fa-plus" /> New Task</a>
            </div>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="container">
        <div className="squad-layout">

          {/* Task Form */}
          <div className="task-panel" id="task">
            <div className="tp-title"><i className="fas fa-plus-circle" />New Task Request</div>
            {submitted && (
              <div className="task-success-msg">
                <i className="fas fa-check" /> Task submitted successfully!
              </div>
            )}
            <form className="task-form" onSubmit={handleSubmit}>
              <div>
                <label className="form-label">Task Type</label>
                <select
                  className="form-input"
                  value={formData.taskType}
                  onChange={e => setFormData(f => ({...f, taskType:e.target.value}))}
                  required
                >
                  <option value="">Select task type…</option>
                  {(taskTypes || []).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Priority</label>
                <select
                  className="form-input"
                  value={formData.priority}
                  onChange={e => setFormData(f => ({...f, priority:e.target.value}))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="form-label">Deadline</label>
                <input
                  type="date" className="form-input"
                  value={formData.deadline}
                  onChange={e => setFormData(f => ({...f, deadline:e.target.value}))}
                />
              </div>
              <div>
                <label className="form-label">Description / Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={e => setFormData(f => ({...f, notes:e.target.value}))}
                  placeholder="Describe your requirements in detail…"
                />
              </div>
              <button type="submit" className="task-submit">
                <i className="fas fa-paper-plane" /> Submit Task
              </button>
            </form>
          </div>

          {/* Chat */}
          <div className="chat-panel" id="chat">
            <div className="chat-header">
              <div className="chat-agent-icon" style={{background:'var(--accent-bg)'}}>
                <i className={`fas ${icon}`} style={{color:'var(--accent)'}} />
              </div>
              <div>
                <div className="chat-agent-name">{name} Agent</div>
                <div className="chat-agent-status">
                  {isConfigured ? 'Flowise AI · Live' : 'Velverse AI · Simulation mode'}
                </div>
              </div>
              <div className="chat-online-dot" />
            </div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`msg-row ${msg.role}`}>
                  <div className="msg-avatar">
                    {msg.role === 'agent' ? <i className={`fas ${icon}`} /> : '👤'}
                  </div>
                  <div>
                    <div className="msg-bubble">{msg.text}</div>
                    <div className="msg-time">{msg.time}</div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="msg-row agent">
                  <div className="msg-avatar"><i className={`fas ${icon}`} /></div>
                  <div>
                    <div className="typing-indicator">
                      <div className="typing-dot"/><div className="typing-dot"/><div className="typing-dot"/>
                    </div>
                    <div className="msg-time">Thinking…</div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-wrap">
              <textarea
                className="chat-input"
                placeholder="Describe your task or ask a question…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                rows={1}
              />
              <button className="chat-send-btn" onClick={sendMsg} aria-label="Send">
                <i className="fas fa-paper-plane" />
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="output-panel">
            <div className="op-title"><i className="fas fa-box-open" />Project Outputs</div>
            {(outputs || []).map((o, i) => (
              <div className="output-item" key={i}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:'0.35rem'}}>
                  <span className="badge badge-indigo">{o.type}</span>
                  <span style={{fontSize:'0.68rem',color:'var(--muted)',fontFamily:'var(--fm)'}}>{o.time}</span>
                </div>
                <div className="output-item-title">{o.title}</div>
                <div className="output-item-sub">{o.desc}</div>
                <div className="output-item-foot">
                  <span style={{fontSize:'0.7rem',color:'var(--muted)',fontFamily:'var(--fm)'}}>{o.size}</span>
                  <button className="output-dl-btn"><i className="fas fa-download" /> Download</button>
                </div>
              </div>
            ))}
            {(!outputs || outputs.length === 0) && (
              <div style={{textAlign:'center',padding:'2rem 1rem',color:'var(--muted)'}}>
                <i className="fas fa-inbox" style={{fontSize:'1.8rem',marginBottom:'0.6rem',display:'block'}} />
                <div style={{fontSize:'0.83rem'}}>No outputs yet. Submit a task to begin.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
