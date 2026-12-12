import React, { useEffect, useMemo, useState } from 'react';
import { portfolio, skillGroups, projects, architecture } from './data/portfolio';
import './App.css';

const commandHelp = 'help · about · skills · projects · education · contact · whoami · clear';

function Terminal() {
  const [history, setHistory] = useState([
    { type: 'output', text: 'Welcome to AshishOS. Type "help" to inspect available commands.' },
  ]);
  const [input, setInput] = useState('');

  const runCommand = (value) => {
    const command = value.trim().toLowerCase();
    if (!command) return;
    let output = '';
    if (command === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }
    if (command === 'help') output = commandHelp;
    else if (command === 'whoami') output = `${portfolio.name} — ${portfolio.title}`;
    else if (command === 'about') output = portfolio.intro;
    else if (command === 'skills') output = skillGroups.map((group) => `${group.label}: ${group.items.join(', ')}`).join('\n');
    else if (command === 'projects') output = projects.map((project) => `${project.name} [${project.status}]`).join('\n');
    else if (command === 'education') output = `${portfolio.education}\n${portfolio.university} · ${portfolio.graduation}`;
    else if (command === 'contact') output = `${portfolio.email}\n${portfolio.github}\n${portfolio.linkedin}`;
    else output = `command not found: ${command}. Type "help" for available commands.`;
    setHistory((items) => [...items, { type: 'command', text: command }, { type: 'output', text: output }]);
    setInput('');
  };

  return (
    <div className="terminal-window" aria-label="Interactive portfolio terminal">
      <div className="window-bar"><span className="window-dots"><i /><i /><i /></span><span>ashish@portfolio: ~</span><span className="window-state">● ONLINE</span></div>
      <div className="terminal-body">
        {history.map((line, index) => (
          <div className={`terminal-line ${line.type}`} key={`${line.text}-${index}`}>
            {line.type === 'command' && <span className="prompt">ashish@portfolio:~$ </span>}
            <span>{line.text}</span>
          </div>
        ))}
        <form onSubmit={(event) => { event.preventDefault(); runCommand(input); }} className="terminal-input-row">
          <span className="prompt">ashish@portfolio:~$ </span>
          <input aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)} autoComplete="off" spellCheck="false" />
          <span className="cursor" />
        </form>
      </div>
    </div>
  );
}

function SystemDashboard() {
  const [now, setNow] = useState(new Date());
  const [online, setOnline] = useState(navigator.onLine);
  const [battery, setBattery] = useState('Unavailable');
  const [viewport, setViewport] = useState(`${window.innerWidth} × ${window.innerHeight}`);
  const [memory, setMemory] = useState('Unavailable');
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    const update = () => setOnline(navigator.onLine);
    const updateViewport = () => setViewport(`${window.innerWidth} × ${window.innerHeight}`);
    const updateMemory = () => {
      const deviceMemory = navigator.deviceMemory;
      setMemory(deviceMemory ? `${deviceMemory} GB available to browser` : 'Unavailable');
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('resize', updateViewport);
    updateMemory();
    if (navigator.getBattery) navigator.getBattery().then((info) => {
      const updateBattery = () => setBattery(`${Math.round(info.level * 100)}%${info.charging ? ' · charging' : ''}`);
      updateBattery();
      info.addEventListener('levelchange', updateBattery);
      info.addEventListener('chargingchange', updateBattery);
    }).catch(() => setBattery('Unavailable'));
    return () => { window.clearInterval(timer); window.removeEventListener('online', update); window.removeEventListener('offline', update); window.removeEventListener('resize', updateViewport); };
  }, []);
  const rows = [
    ['LOCAL TIME', now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })],
    ['DATE', now.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })],
    ['VIEWPORT', viewport],
    ['NETWORK', online ? 'ONLINE' : 'OFFLINE'],
    ['BATTERY', battery],
    ['MEMORY', memory],
    ['PLATFORM', navigator.platform || 'Unavailable'],
  ];
  return <div className="dashboard panel"><div className="panel-heading"><span>SYS.MONITOR</span><span className="live-dot">● LIVE</span></div>{rows.map(([label, value]) => <div className="metric-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}

function ContactForm() {
  const [status, setStatus] = useState({ type: '', message: '' });
  const [sending, setSending] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    if (form.get('website')) return;
    const sentAt = JSON.parse(window.localStorage.getItem('portfolio-contact-sent-at') || '[]')
      .filter((timestamp) => Date.now() - timestamp < 60 * 60 * 1000);
    if (sentAt.length >= 3) {
      setStatus({ type: 'error', message: 'Message limit reached. Please try again later.' });
      return;
    }
    setSending(true);
    setStatus({ type: '', message: '' });
    form.append('_subject', `Portfolio enquiry from ${form.get('name')}`);
    form.append('_replyto', form.get('email'));
    try {
      const response = await fetch(process.env.REACT_APP_FORMSPREE_ENDPOINT || 'https://formspree.io/f/mdadppnk', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: form
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.errors?.[0]?.message || 'Unable to send message.');
      window.localStorage.setItem('portfolio-contact-sent-at', JSON.stringify([...sentAt, Date.now()]));
      formElement.reset();
      setStatus({ type: 'success', message: 'Message sent successfully to Ashish.' });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setSending(false);
    }
  };
  return <form className="contact-form panel" onSubmit={submit}>
    <div className="panel-heading"><span>TRANSMIT_MESSAGE</span><span>SECURE FORM</span></div>
    <div className="form-body">
      <label htmlFor="contact-name">NAME<input id="contact-name" name="name" required /></label>
      <label htmlFor="contact-email">EMAIL<input id="contact-email" name="email" type="email" required /></label>
      <label htmlFor="contact-message">MESSAGE<textarea id="contact-message" name="message" rows="4" required /></label>
      <label className="honeypot" htmlFor="contact-website">WEBSITE<input id="contact-website" name="website" tabIndex="-1" autoComplete="off" /></label>
      <button className="button primary" type="submit" disabled={sending}>{sending ? 'SENDING...' : 'SEND MESSAGE ↗'}</button>
      {status.message && <p className={`form-status ${status.type}`}>{status.message}</p>}
    </div>
  </form>;
}

function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: 'bot', text: 'System online. Ask me about Ashish’s projects, skills, education, or technical interests.' }]);
  const answers = {
    'tell me about securex': 'SecureX is an adaptive threat detection platform under development. It combines signature checks, security rules, Isolation Forest anomaly detection, risk scoring, and a planned RAG advisory assistant.',
    'what ai/ml technologies does ashish use': 'Python, scikit-learn, anomaly detection, LangChain, Hugging Face, RAG, ChromaDB, sentence-transformers, and API-based LLM applications.',
    'explain the securex architecture': 'Telemetry feeds rule and ML detection, then risk scoring classifies the event. Security context is retrieved from ChromaDB for advisory output, while SQLite stores event logs.',
    'what projects has ashish built': projects.map((project) => project.name).join(', ') + '.',
    'how can i contact ashish': `Email ${portfolio.email}, or use GitHub and LinkedIn from the contact panel.`,
  };
  const ask = (question) => setMessages((items) => [...items, { from: 'user', text: question }, { from: 'bot', text: answers[question.toLowerCase()] || 'I can answer questions about Ashish’s portfolio, projects, skills, education, and contact details.' }]);
  return <><button className="assistant-launch" onClick={() => setOpen(!open)} aria-expanded={open}>◈ <span>ASHISH_AI_ASSISTANT</span></button>{open && <div className="assistant-panel panel"><div className="panel-heading"><span>ASSISTANT / FAQ MODE</span><button onClick={() => setOpen(false)} aria-label="Close assistant">×</button></div><div className="chat-messages">{messages.map((message, index) => <div className={`chat-message ${message.from}`} key={`${message.text}-${index}`}>{message.text}</div>)}</div><div className="suggestions">{Object.keys(answers).map((question) => <button key={question} onClick={() => ask(question)}>{question}</button>)}</div></div>}</>;
}

function App() {
  const [activeProject, setActiveProject] = useState(null);
  const [activeArch, setActiveArch] = useState(0);
  const year = new Date().getFullYear();
  const nav = useMemo(() => ['about', 'stack', 'projects', 'contact'], []);
  return <div className="app-shell">
    <header className="site-header"><a className="brand" href="#top"><span className="brand-mark">[A]</span><span>ASHISH<span className="accent">.DEV</span></span></a><nav>{nav.map((item) => <a href={`#${item}`} key={item}>{item.toUpperCase()}</a>)}</nav><span className="header-status"><i /> AVAILABLE FOR BUILDING</span></header>
    <main id="top">
      <section className="hero-section content-grid"><div className="hero-copy"><div className="eyebrow"><span className="signal" /> SYSTEM@ASHISH:~$ AI_ML_DEVELOPER</div><h1>Intelligence<br /><span>under construction.</span></h1><p>{portfolio.intro}</p><div className="hero-actions"><a className="button primary" href="#contact">CONTACT ME <span>↗</span></a><a className="button" href={portfolio.github} target="_blank" rel="noreferrer">GITHUB <span>↗</span></a><a className="text-link" href="/Ashish Shakya resume.pdf" target="_blank" rel="noreferrer">DOWNLOAD RESUME ↓</a></div><div className="hero-meta"><span>LOC // INDIA</span><span>FOCUS // AI + SECURITY</span><span>GRAD // 2027</span></div></div><Terminal /></section>
      <section className="status-section"><div className="section-kicker">01 / LIVE SYSTEM DASHBOARD</div><div className="dashboard-grid"><SystemDashboard /><div className="panel status-log"><div className="panel-heading"><span>AI_MODELS_STATE.LOG</span><span>v0.7.2</span></div>{[['ML ENGINE', 'scikit-learn / Isolation Forest', 'READY'], ['LLM LAYER', 'LangChain / OpenAI APIs', 'STANDBY'], ['RETRIEVAL', 'RAG / ChromaDB', 'READY'], ['BACKEND', 'Python / Flask / REST', 'ACTIVE']].map(([label, value, state]) => <div className="model-row" key={label}><span className="model-icon">◌</span><div><strong>{label}</strong><small>{value}</small></div><em>{state}</em></div>)}</div></div></section>
      <section id="about" className="about-section content-grid"><div><div className="section-kicker">02 / ABOUT_ME.LOG</div><h2>Building systems<br /><span>that think clearly.</span></h2></div><div className="about-copy"><p>I’m a Computer Science student at Sharda University focused on turning complex problems into useful software. My work lives at the intersection of machine learning, backend engineering, cybersecurity, and automation.</p><p className="muted">This portfolio is a living interface — part profile, part lab notebook, and part command line into the things I’m learning.</p><div className="education-line"><span>EDUCATION</span><strong>{portfolio.education}</strong><small>{portfolio.university} · {portfolio.graduation}</small></div></div></section>
      <section id="stack" className="stack-section"><div className="section-kicker">03 / TECHNICAL_STACK</div><div className="skills-grid">{skillGroups.map((group) => <div className="skill-group" key={group.label}><h3>{group.label}</h3>{group.items.map((item) => <span key={item}>{item}</span>)}</div>)}</div></section>
      <section className="architecture-section"><div className="section-kicker">04 / SECUREX_ARCHITECTURE</div><div className="architecture-layout"><div className="architecture-list">{architecture.map(([number, title], index) => <button className={activeArch === index ? 'selected' : ''} onClick={() => setActiveArch(index)} key={number}><span>{number}</span><strong>{title}</strong><b>→</b></button>)}</div><div className="architecture-detail panel"><div className="architecture-orbit">SECURE<span>X</span><small>ADAPTIVE THREAT DETECTION</small></div><p>{architecture[activeArch][2]}</p><div className="flow-line"><i /><i /><i /><i /></div><span className="muted">Interactive system layer {architecture[activeArch][0]} of 06</span></div></div></section>
      <section id="projects" className="projects-section"><div className="section-kicker">05 / PROJECT_REPOSITORY.LOG</div><div className="section-intro"><h2>Selected builds.</h2><p>Experiments, prototypes, and systems in progress.</p></div><div className="projects-grid">{projects.map((project) => <article className="project-card" key={project.name}><div className="project-top"><span className="project-index">0{projects.indexOf(project) + 1}</span><span className="project-status">{project.status}</span></div><h3>{project.name}</h3><small>{project.type}</small><p>{project.description}</p><div className="tag-list">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="project-actions">{project.github ? <a href={project.github} target="_blank" rel="noreferrer">VIEW REPO ↗</a> : <span className="muted">REPOSITORY PENDING</span>}<button onClick={() => setActiveProject(project)}>DETAILS +</button></div></article>)}</div></section>
      <section className="workflow-section"><div className="section-kicker">06 / WORKFLOW_DAEMON</div><div className="workflow-grid">{['Problem analysis + research', 'System architecture + design', 'Development + prototyping', 'Testing + evaluation', 'Deployment + improvement'].map((phase, index) => <div className="workflow-step" key={phase}><span>PHASE 0{index + 1}</span><strong>{phase}</strong><i>●</i></div>)}</div><p className="muted workflow-note">A general development workflow, not a claim about employment history.</p></section>
      <section id="contact" className="contact-section content-grid"><div><div className="section-kicker">07 / OPEN_CHANNEL</div><h2>Let’s build<br /><span>something useful.</span></h2><p className="muted">Have a problem worth exploring? Send a signal.</p><div className="contact-panel panel"><div className="contact-row"><span>EMAIL</span><a href={`mailto:${portfolio.email}`}>{portfolio.email}</a></div><div className="contact-row"><span>GITHUB</span><a href={portfolio.github} target="_blank" rel="noreferrer">github.com/ashish-shakya16 ↗</a></div><div className="contact-row"><span>LINKEDIN</span><a href={portfolio.linkedin} target="_blank" rel="noreferrer">ashish-shakya2023 ↗</a></div></div></div><ContactForm /></section>
    </main>
    <footer><span>SYSTEM@ASHISH:~$ exit</span><span>© {year} Ashish Shakya · built with curiosity and code.</span></footer>
    <Assistant />
    {activeProject && <div className="modal-backdrop" onClick={() => setActiveProject(null)}><div className="project-modal panel" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setActiveProject(null)}>×</button><span className="section-kicker">{activeProject.type}</span><h2>{activeProject.name}</h2><p>{activeProject.description}</p><h3>STACK</h3><div className="tag-list">{activeProject.stack.map((tag) => <span key={tag}>{tag}</span>)}</div><p className="muted">This project record is based on currently verified portfolio information. More implementation details will be added as the build evolves.</p></div></div>}
  </div>;
}

export default App;
