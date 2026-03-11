import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Billing.css'

const HISTORY = [
  { date:'Mar 01, 2026', desc:'Pro Plan – Monthly',  amount:'$29.00',  status:'Paid' },
  { date:'Feb 01, 2026', desc:'Pro Plan – Monthly',  amount:'$29.00',  status:'Paid' },
  { date:'Jan 01, 2026', desc:'Pro Plan – Monthly',  amount:'$29.00',  status:'Paid' },
  { date:'Dec 01, 2025', desc:'Starter Plan',         amount:'$0.00',   status:'Free' },
]

// Per-period prices for the in-page plan switcher
const UPGRADE_PLANS = {
  month: [
    { name:'Starter',    price:0,   label:'$0/mo',    desc:'Free forever, 3 projects' },
    { name:'Pro',        price:29,  label:'$29/mo',   desc:'Unlimited projects & API' },
    { name:'Enterprise', price:249, label:'$249/mo',  desc:'Dedicated pool & SLA' },
  ],
  year: [
    { name:'Starter',    price:0,    label:'$0/yr',    desc:'Free forever, 3 projects' },
    { name:'Pro',        price:290,  label:'$290/yr',  desc:'~$24/mo billed annually' },
    { name:'Enterprise', price:2490, label:'$2490/yr', desc:'~$208/mo billed annually' },
  ],
}

export default function Billing() {
  const location = useLocation()
  const navigate  = useNavigate()
  const { user, isLoggedIn } = useAuth()

  // Receive plan + period + price from Pricing page
  const incoming = location.state || {}
  const [billingPeriod, setBillingPeriod] = useState(incoming.period || 'month')
  const [selectedPlan,  setSelectedPlan]  = useState(incoming.plan   || 'Pro')

  // When the user changes period, keep same plan name but recalculate price
  const currentPlans = UPGRADE_PLANS[billingPeriod]
  const activePlan   = currentPlans.find(p => p.name === selectedPlan) || currentPlans[1]
  const price = activePlan.price

  const [pmTab,     setPmTab]    = useState('card')
  const [cardNum,   setCardNum]  = useState('')
  const [cardName,  setCardName] = useState('')
  const [cardExp,   setCardExp]  = useState('')
  const [cardCvv,   setCardCvv]  = useState('')
  const [paying,    setPaying]   = useState(false)
  const [success,   setSuccess]  = useState(false)

  const formatCard = v => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19)
  const formatExp  = v => v.replace(/\D/g,'').replace(/^(\d{2})(\d)/,'$1/$2').slice(0,5)
  const displayNum = cardNum ? cardNum.padEnd(19,'•') : '•••• •••• •••• ••••'

  const gst   = +(price * 0.18).toFixed(2)
  const total = +(price + gst).toFixed(2)

  const handlePay = async () => {
    setPaying(true)
    await new Promise(r => setTimeout(r, 1500))
    setPaying(false)
    setSuccess(true)
  }

  if (!isLoggedIn) { navigate('/login'); return null }

  return (
    <div className="billing-page">
      <div className="bg-grid" />
      <div className="container" style={{paddingBottom:'80px'}}>
        <div style={{marginBottom:'2rem'}}>
          <div className="eyebrow">Billing</div>
          <h1 className="section-title" style={{fontSize:'1.9rem'}}>Billing &amp; Subscription</h1>
          <p style={{color:'var(--muted2)',fontSize:'0.88rem'}}>Manage your plan, payment method and billing history.</p>
        </div>

        {success && (
          <div style={{background:'rgba(34,197,94,0.08)',border:'1px solid rgba(34,197,94,0.25)',borderRadius:12,padding:'1rem 1.4rem',marginBottom:'1.5rem',display:'flex',alignItems:'center',gap:'0.8rem',color:'#4ade80',fontSize:'0.88rem'}}>
            <i className="fas fa-circle-check" />
            <div><strong>Payment successful!</strong> Your <strong>{selectedPlan}</strong> ({billingPeriod === 'year' ? 'Annual' : 'Monthly'}) plan is now active.</div>
          </div>
        )}

        <div className="billing-layout">
          {/* ── Left ── */}
          <div className="billing-main">

            {/* Current plan */}
            <div className="billing-plan-banner">
              <div className="bpb-icon">🤖</div>
              <div className="bpb-info">
                <div className="bpb-name">{user?.plan || 'Pro'} Plan</div>
                <div className="bpb-sub">Next billing: April 01, 2026</div>
              </div>
              <div className="bpb-price">{user?.plan === 'Starter' ? 'Free' : '$29/mo'}</div>
            </div>

            {/* Payment Method */}
            <div className="b-card">
              <div className="b-card-title"><i className="fas fa-credit-card" />Payment Method</div>
              <div className="pm-tabs">
                {[['card','fa-credit-card','Card'],['upi','fa-mobile-alt','UPI'],['bank','fa-university','Bank']].map(([id,icon,label]) => (
                  <button key={id} className={`pm-tab${pmTab===id?' active':''}`} onClick={()=>setPmTab(id)}>
                    <i className={`fas ${icon}`} />{label}
                  </button>
                ))}
              </div>

              {pmTab === 'card' && (
                <>
                  <div className="card-preview">
                    <div className="card-chip" />
                    <div className="card-number">{displayNum}</div>
                    <div className="card-footer">
                      <div>
                        <div className="card-footer-label">Card Holder</div>
                        <div className="card-footer-val">{cardName || 'YOUR NAME'}</div>
                      </div>
                      <div>
                        <div className="card-footer-label">Expires</div>
                        <div className="card-footer-val">{cardExp || 'MM/YY'}</div>
                      </div>
                      <div className="card-brand">VISA</div>
                    </div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:'0.9rem'}}>
                    <div>
                      <label className="form-label">Card Number</label>
                      <input className="form-input" placeholder="1234 5678 9012 3456" value={cardNum} onChange={e=>setCardNum(formatCard(e.target.value))} maxLength={19} />
                    </div>
                    <div>
                      <label className="form-label">Cardholder Name</label>
                      <input className="form-input" placeholder="John Doe" value={cardName} onChange={e=>setCardName(e.target.value)} />
                    </div>
                    <div className="form-row-2">
                      <div>
                        <label className="form-label">Expiry</label>
                        <input className="form-input" placeholder="MM/YY" value={cardExp} onChange={e=>setCardExp(formatExp(e.target.value))} maxLength={5} />
                      </div>
                      <div>
                        <label className="form-label">CVV</label>
                        <input className="form-input" placeholder="•••" value={cardCvv} onChange={e=>setCardCvv(e.target.value.replace(/\D/g,'').slice(0,4))} maxLength={4} type="password" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {pmTab === 'upi' && (
                <div>
                  <label className="form-label">UPI ID</label>
                  <input className="form-input" placeholder="yourname@upi" style={{marginBottom:'0.8rem'}} />
                  <div style={{display:'flex',gap:'0.6rem',flexWrap:'wrap',marginTop:'0.5rem'}}>
                    {['GPay','PhonePe','Paytm','BHIM'].map(app => (
                      <div key={app} style={{padding:'0.4rem 0.9rem',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8,fontSize:'0.8rem',color:'var(--muted2)',cursor:'pointer'}}>{app}</div>
                    ))}
                  </div>
                </div>
              )}

              {pmTab === 'bank' && (
                <div style={{display:'flex',flexDirection:'column',gap:'0.6rem'}}>
                  {[['Bank Name','HDFC Bank'],['Account Number','1234 5678 9012'],['IFSC Code','HDFC0001234'],['Account Type','Current']].map(([label,val]) => (
                    <div key={label} style={{display:'flex',justifyContent:'space-between',padding:'0.7rem 0',borderBottom:'1px solid rgba(255,255,255,0.05)',fontSize:'0.84rem'}}>
                      <span style={{color:'var(--muted2)'}}>{label}</span>
                      <span style={{fontWeight:600}}>{val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Plan + Period selection */}
            <div className="b-card">
              <div className="b-card-title"><i className="fas fa-arrow-up" />Change Plan</div>

              {/* Billing period toggle inside billing page */}
              <div className="billing-period-toggle">
                <button
                  className={`bpt-opt${billingPeriod==='month'?' active':''}`}
                  onClick={()=>setBillingPeriod('month')}
                >Monthly</button>
                <button
                  className={`bpt-opt${billingPeriod==='year'?' active':''}`}
                  onClick={()=>setBillingPeriod('year')}
                >Annual <span className="bpt-save">Save 20%</span></button>
              </div>

              <div className="plan-options">
                {currentPlans.map(p => (
                  <div key={p.name} className={`plan-opt${selectedPlan===p.name?' selected':''}`}
                    onClick={()=>setSelectedPlan(p.name)}>
                    <div className="plan-opt-radio" />
                    <div style={{flex:1}}>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'0.15rem'}}>
                        <span className="plan-opt-name">{p.name}</span>
                        <span className="plan-opt-price">{p.label}</span>
                      </div>
                      <div className="plan-opt-desc">{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Billing History */}
            <div className="b-card">
              <div className="b-card-title"><i className="fas fa-receipt" />Billing History</div>
              <table className="bh-table">
                <thead>
                  <tr><th>Date</th><th>Description</th><th>Amount</th><th>Status</th><th></th></tr>
                </thead>
                <tbody>
                  {HISTORY.map((h,i) => (
                    <tr key={i}>
                      <td style={{fontFamily:'var(--fm)',fontSize:'0.78rem'}}>{h.date}</td>
                      <td>{h.desc}</td>
                      <td style={{color:'var(--white)',fontWeight:600}}>{h.amount}</td>
                      <td><span className={`badge ${h.status==='Paid'?'badge-green':'badge-indigo'}`}>{h.status}</span></td>
                      <td><button className="download-btn"><i className="fas fa-download" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Sidebar summary ── */}
          <div className="billing-sidebar">
            <div className="b-card">
              <div className="b-card-title"><i className="fas fa-receipt" />Order Summary</div>

              <div className="summary-row">
                <span style={{color:'var(--muted2)'}}>Plan</span>
                <span>{selectedPlan}</span>
              </div>
              <div className="summary-row">
                <span style={{color:'var(--muted2)'}}>Billing</span>
                <span>{billingPeriod === 'year' ? 'Annual' : 'Monthly'}</span>
              </div>
              <div className="summary-row">
                <span style={{color:'var(--muted2)'}}>Subtotal</span>
                <span>${price.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span style={{color:'var(--muted2)'}}>GST (18%)</span>
                <span>${gst}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span style={{color:'var(--accent)'}}>${total}</span>
              </div>

              <button className="pay-btn" onClick={handlePay} disabled={paying||success}>
                {paying ? <><i className="fas fa-spinner fa-spin" /> Processing…</> :
                 success ? <><i className="fas fa-check" /> Confirmed</> :
                 <><i className="fas fa-lock" /> Pay ${total}</>}
              </button>
              <div className="secure-note">
                <i className="fas fa-shield-alt" /> Secured by 256-bit SSL
              </div>
            </div>

            <div className="b-card">
              <div className="b-card-title" style={{marginBottom:'0.8rem'}}><i className="fas fa-info-circle" />Subscription Info</div>
              {[
                ['Status','Active'],
                ['Plan', selectedPlan],
                ['Billing', billingPeriod === 'year' ? 'Annual' : 'Monthly'],
                ['Next Renewal','Apr 01, 2026'],
              ].map(([k,v]) => (
                <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'0.55rem 0',borderBottom:'1px solid rgba(255,255,255,0.05)',fontSize:'0.83rem'}}>
                  <span style={{color:'var(--muted2)'}}>{k}</span>
                  <span style={{fontWeight:600,color:k==='Status'?'var(--success)':'var(--white)'}}>{v}</span>
                </div>
              ))}
              <button style={{width:'100%',marginTop:'1.2rem',padding:'0.7rem',background:'rgba(239,68,68,0.07)',border:'1px solid rgba(239,68,68,0.22)',borderRadius:8,color:'var(--error)',fontSize:'0.82rem',fontWeight:600,cursor:'pointer',transition:'all 0.2s'}}>
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
