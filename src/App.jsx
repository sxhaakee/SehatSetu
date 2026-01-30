import React, { useState, useEffect } from 'react';
import {
  Users,
  Activity,
  PlusCircle,
  Search,
  Bell,
  User,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Home,
  Settings,
  Menu,
  X,
  Heart,
  Droplets,
  Scale,
  QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

// Mock Data for demonstration
const MOCK_PATIENTS = [
  { id: 1, name: "Ramesh Kumar", age: 58, village: "Belma", lastCheckup: "2026-01-15", status: "High Risk", bp: "150/95" },
  { id: 2, name: "Sunita Devi", age: 42, village: "Naringana", lastCheckup: "2026-01-20", status: "Stable", bp: "125/82" },
  { id: 3, name: "Abdul Rahim", age: 65, village: "Kotekar", lastCheckup: "2026-01-25", status: "Follow-up", bp: "138/88" },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientCard, setSelectedPatientCard] = useState(null);

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        style={{
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          padding: '1.5rem 1rem',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100,
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem', whiteSpace: 'nowrap' }}>
          <div style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: '12px' }}>
            <Activity size={24} />
          </div>
          {isSidebarOpen && <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary)' }}>Aarogya Track</span>}
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <SidebarItem
            icon={<Home size={20} />}
            label="Dashboard"
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            collapsed={!isSidebarOpen}
          />
          <SidebarItem
            icon={<Users size={20} />}
            label="Patients"
            active={activeTab === 'patients'}
            onClick={() => setActiveTab('patients')}
            collapsed={!isSidebarOpen}
          />
          <SidebarItem
            icon={<PlusCircle size={20} />}
            label="New Check-up"
            active={activeTab === 'checkup'}
            onClick={() => setActiveTab('checkup')}
            collapsed={!isSidebarOpen}
          />
          <SidebarItem
            icon={<TrendingUp size={20} />}
            label="Reports"
            active={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            collapsed={!isSidebarOpen}
          />
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
          <SidebarItem
            icon={<Settings size={20} />}
            label="Settings"
            collapsed={!isSidebarOpen}
          />
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              marginTop: '1rem',
              width: '100%',
              justifyContent: isSidebarOpen ? 'flex-start' : 'center'
            }}
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.875rem' }}>
              {activeTab === 'dashboard' && 'Welcome back, Health Worker'}
              {activeTab === 'patients' && 'Patient Registry'}
              {activeTab === 'checkup' && 'New Health Check-up'}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>Mangalore Rural Health Center - Unit 04</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="glass" style={{ padding: '0.5rem', borderRadius: '50%', cursor: 'pointer', position: 'relative' }}>
              <Bell size={20} />
              <div style={{ position: 'absolute', top: 0, right: 0, width: 8, height: 8, background: '#ef4444', borderRadius: '50%', border: '2px solid white' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.25rem 0.75rem', border: '1px solid var(--border)', borderRadius: '999px', background: 'white' }}>
              <div style={{ width: 32, height: 32, background: '#e2e8f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                <User size={18} color="var(--text-muted)" />
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Asha K.</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="grid">
              <StatCard title="Total Patients" value="1,248" trend="+12" icon={<Users color="var(--primary)" />} />
              <StatCard title="Pending Checkups" value="24" trend="-5" icon={<AlertCircle color="var(--accent)" />} />
              <StatCard title="High Risk Cases" value="8" trend="+2" icon={<TrendingUp color="#ef4444" />} />

              <div className="card" style={{ gridColumn: 'span 2' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: 0 }}>Recent Check-ups</h3>
                  <button className="btn-primary" style={{ fontSize: '0.875rem' }}>View All <ChevronRight size={16} /></button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {MOCK_PATIENTS.map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', padding: '1rem', background: 'var(--background)', borderRadius: '12px', gap: '1.5rem' }}>
                      <div style={{ width: 48, height: 48, background: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{p.name[0]}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{p.village} • Last check-up: {p.lastCheckup}</div>
                      </div>
                      <div style={{ fontWeight: 700, textAlign: 'right' }}>
                        <div>{p.bp}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>mmHg</div>
                      </div>
                      <span className={`badge ${p.status === 'High Risk' ? 'badge-error' : p.status === 'Stable' ? 'badge-success' : 'badge-warning'}`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '1.5rem' }}>Village Coverage</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <CoverageItem label="Belma" percentage={85} />
                  <CoverageItem label="Naringana" percentage={62} color="var(--accent)" />
                  <CoverageItem label="Kotekar" percentage={94} color="var(--secondary)" />
                  <CoverageItem label="Mudipu" percentage={45} color="#ef4444" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'patients' && (
            <motion.div key="patients" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ position: 'relative' }}>
                  <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                  <input
                    type="text"
                    placeholder="Search by name, village, or ID..."
                    style={{ paddingLeft: '3rem' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid">
                {MOCK_PATIENTS.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map(p => (
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    key={p.id}
                    className="card"
                    style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ width: 56, height: 56, background: 'var(--background)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>{p.name[0]}</div>
                      <span className={`badge ${p.status === 'High Risk' ? 'badge-error' : 'badge-success'}`}>{p.status}</span>
                    </div>
                    <div>
                      <h3 style={{ margin: 0 }}>{p.name}</h3>
                      <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0' }}>{p.age} years • {p.village}</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>BP</div>
                        <div style={{ fontWeight: 700 }}>{p.bp}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Last Visit</div>
                        <div style={{ fontWeight: 700 }}>Jan 15</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.875rem' }}>View History</button>
                      <button
                        onClick={() => setSelectedPatientCard(p)}
                        style={{ background: 'var(--background)', border: '1px solid var(--border)', padding: '0.5rem' }}
                      >
                        <QrCode size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* QR Code Modal */}
              <AnimatePresence>
                {selectedPatientCard && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
                    onClick={() => setSelectedPatientCard(null)}
                  >
                    <motion.div
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="card"
                      style={{ maxWidth: '400px', width: '100%', textAlign: 'center', background: 'white' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h2 style={{ marginBottom: '0.5rem' }}>Digital Health Card</h2>
                      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Scan to view patient history</p>

                      <div style={{ background: 'white', padding: '1rem', display: 'inline-block', borderRadius: '16px', border: '2px solid var(--border)', marginBottom: '2rem' }}>
                        <QRCodeSVG
                          value={`https://aarogya-track.app/patient/${selectedPatientCard.id}`}
                          size={200}
                          level="H"
                          includeMargin={true}
                        />
                      </div>

                      <div style={{ textAlign: 'left', background: 'var(--background)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>PATIENT NAME</div>
                        <div style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '1rem' }}>{selectedPatientCard.name}</div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AGE</div>
                            <div style={{ fontWeight: 600 }}>{selectedPatientCard.age} Years</div>
                          </div>
                          <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>VILLAGE</div>
                            <div style={{ fontWeight: 600 }}>{selectedPatientCard.village}</div>
                          </div>
                        </div>
                      </div>

                      <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setSelectedPatientCard(null)}>Close</button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'checkup' && (
            <motion.div key="checkup" variants={pageVariants} initial="initial" animate="animate" exit="exit" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <div className="card">
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', padding: '1rem', background: 'var(--background)', borderRadius: '16px' }}>
                  <div style={{ width: 64, height: 64, background: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Search size={32} color="var(--text-muted)" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0 }}>Select Patient</h3>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Search for an existing patient or register a new one</p>
                  </div>
                </div>

                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div>
                    <div className="input-group">
                      <label><Heart size={16} inline /> Blood Pressure (mmHg)</label>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="number" placeholder="Systolic" />
                        <span style={{ display: 'flex', alignItems: 'center' }}>/</span>
                        <input type="number" placeholder="Diastolic" />
                      </div>
                    </div>
                    <div className="input-group">
                      <label><Droplets size={16} inline /> Blood Sugar (mg/dL)</label>
                      <input type="number" placeholder="Enter reading" />
                    </div>
                  </div>
                  <div>
                    <div className="input-group">
                      <label><Scale size={16} inline /> Weight (kg)</label>
                      <input type="number" placeholder="Enter weight" />
                    </div>
                    <div className="input-group">
                      <label>Additional Notes</label>
                      <textarea placeholder="Observations..." rows="4" style={{ resize: 'none' }}></textarea>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Check-up</button>
                  <button style={{ background: 'var(--background)', border: '1px solid var(--border)', flex: 1, justifyContent: 'center' }}>Cancel</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// Sub-components
function SidebarItem({ icon, label, active, onClick, collapsed }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
        color: active ? 'var(--primary)' : 'var(--text-muted)',
        width: '100%',
        justifyContent: collapsed ? 'center' : 'flex-start',
        border: 'none',
        padding: '0.875rem'
      }}
    >
      {icon}
      {!collapsed && <span>{label}</span>}
    </button>
  );
}

function StatCard({ title, value, trend, icon }) {
  const isPositive = trend.startsWith('+');
  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.15 }}>
        {React.cloneElement(icon, { size: 48 })}
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>{title}</div>
      <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>{value}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 600, color: isPositive ? '#166534' : '#991b1b' }}>
        {trend}% from last month
      </div>
    </div>
  );
}

function CoverageItem({ label, percentage, color = 'var(--primary)' }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <span style={{ color: 'var(--text-muted)' }}>{percentage}%</span>
      </div>
      <div style={{ height: 8, background: 'var(--background)', borderRadius: 999, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ height: '100%', background: color }}
        />
      </div>
    </div>
  );
}

export default App;
