import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, ShieldCheck, BarChart3, LockKeyhole, LogOut, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { questions } from './questions';
import { supabase, isSupabaseConfigured } from './supabase';

const sections = [
  { title: 'Zu deiner Person', from: 0, to: 2 },
  { title: 'Dein Interesse am EBM-Master', from: 3, to: 8 },
  { title: 'Auslandssemester und Double Degree', from: 9, to: 12 },
  { title: 'Voraussetzungen und Bewerbung', from: 13, to: 17 },
  { title: 'Deine Wünsche', from: 18, to: 20 },
];

function Header({ admin, onAdmin }) {
  return <header className="topbar"><div className="brand"><div className="brand-mark"><GraduationCap size={22}/></div><div><strong>HOCHSCHULE BREMERHAVEN</strong><span>EUROPEAN BUSINESS MANAGEMENT</span></div></div><button className="admin-link" onClick={onAdmin}>{admin ? 'Zur Umfrage' : 'Administration'} <LockKeyhole size={15}/></button></header>;
}

function Question({ q, value, onChange, index }) {
  const setMulti = (option) => {
    const current = Array.isArray(value) ? value : [];
    onChange(current.includes(option) ? current.filter(x => x !== option) : [...current, option]);
  };
  return <section className="question-card" id={q.id}>
    <div className="q-number">FRAGE {index + 1}</div>
    <h3>{q.title}</h3>
    {q.hint && <p className="hint">{q.hint}</p>}
    {q.type === 'single' && <div className="options">{q.options.map(o => <label className={`option ${value === o ? 'selected' : ''}`} key={o}><input type="radio" name={q.id} checked={value === o} onChange={() => onChange(o)}/><span className="radio-dot"/><span>{o}</span></label>)}</div>}
    {q.type === 'multi' && <div className="options">{q.options.map(o => <label className={`option ${Array.isArray(value) && value.includes(o) ? 'selected' : ''}`} key={o}><input type="checkbox" checked={Array.isArray(value) && value.includes(o)} onChange={() => setMulti(o)}/><span className="check-box"/><span>{o}</span></label>)}</div>}
    {q.type === 'matrix' && <div className="matrix-wrap"><div className="matrix-head"><span></span>{q.options.map(o => <span key={o}>{o}</span>)}</div>{q.rows.map(row => <div className="matrix-row" key={row}><strong>{row}</strong><div className="matrix-options">{q.options.map(o => <label key={o} className={`matrix-choice ${(value || {})[row] === o ? 'selected' : ''}`}><input type="radio" name={`${q.id}-${row}`} checked={(value || {})[row] === o} onChange={() => onChange({...value, [row]:o})}/><span>{o}</span></label>)}</div></div>)}</div>}
    {q.type === 'text' && <textarea value={value || ''} onChange={e => onChange(e.target.value)} rows="5" placeholder="Deine Antwort (optional) …"/>}
  </section>;
}

function Survey({ onAdmin }) {
  const [answers, setAnswers] = useState({});
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(false);
  const current = sections[page];
  const visible = questions.slice(current.from, current.to + 1);
  const answeredCount = questions.filter(q => q.type === 'text' ? true : q.type === 'matrix' ? q.rows.every(r => answers[q.id]?.[r]) : q.type === 'multi' ? (answers[q.id] || []).length > 0 : Boolean(answers[q.id])).length;
  const progress = Math.round(((page + 1) / sections.length) * 100);
  const setAnswer = (id, value) => setAnswers(a => ({...a, [id]:value}));
  const missing = visible.filter(q => q.type !== 'text' && (q.type === 'matrix' ? !q.rows.every(r => answers[q.id]?.[r]) : q.type === 'multi' ? !(answers[q.id] || []).length : !answers[q.id]));
  const next = () => {
    if (missing.length) { setError('Bitte beantworte zunächst alle Pflichtfragen in diesem Abschnitt.'); return; }
    setError(''); setPage(p => Math.min(p + 1, sections.length - 1)); window.scrollTo({top:0, behavior:'smooth'});
  };
  const submit = async () => {
    if (missing.length) { setError('Bitte beantworte zunächst alle Pflichtfragen in diesem Abschnitt.'); return; }
    if (!consent) { setError('Bitte bestätige kurz, dass du die Hinweise zur Umfrage gelesen hast.'); return; }
    if (!isSupabaseConfigured) { setError('Die Datenbankverbindung ist noch nicht eingerichtet. Bitte trage zuerst die Supabase-Zugangsdaten ein.'); return; }
    setStatus('sending'); setError('');
    const payload = { answers, survey_version: 'ebm-2027-v1' };
    const { error: insertError } = await supabase.from('survey_responses').insert({ answers: payload });
    if (insertError) { setStatus('idle'); setError('Die Antwort konnte nicht gespeichert werden. Bitte versuche es erneut. (' + insertError.message + ')'); return; }
    setStatus('done');
  };
  if (status === 'done') return <main className="success-panel"><div className="success-icon"><CheckCircle2 size={42}/></div><p className="eyebrow">HOCHSCHULE BREMERHAVEN</p><h1>Vielen Dank für deine Teilnahme!</h1><p>Deine Antworten wurden erfolgreich übermittelt und helfen dabei, den Master European Business Management besser auf die Interessen der Studierenden auszurichten.</p><button className="primary" onClick={() => {setAnswers({});setPage(0);setStatus('idle');setConsent(false)}}>Weitere Antwort abgeben</button></main>;
  return <main className="page-shell">
    <div className="hero"><div className="eyebrow">HOCHSCHULE BREMERHAVEN · MASTERUMFRAGE</div><h1>Deine Zukunft.<br/><em>Dein Master.</em></h1><p>Wir möchten wissen, wie Studierende über den Master European Business Management denken. Deine Einschätzung hilft uns, das Studienangebot besser zu verstehen.</p><div className="hero-meta"><span><span className="meta-dot"/> 21 Fragen</span><span>Ca. 8 Minuten</span><span>Anonym ausgewertet</span></div></div>
    <div className="progress-card"><div className="progress-top"><span>Abschnitt {page + 1} von {sections.length}</span><strong>{progress}%</strong></div><div className="progress-track"><div style={{width:`${progress}%`}}/></div><div className="section-title">{current.title}</div></div>
    {visible.map((q, i) => <Question key={q.id} q={q} index={current.from + i} value={answers[q.id]} onChange={v => setAnswer(q.id,v)}/>)}
    {page === sections.length - 1 && <div className="consent-box"><ShieldCheck size={19}/><label><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> Ich habe die Hinweise gelesen und bin mit der anonymen Auswertung meiner Antworten einverstanden.</label></div>}
    {error && <div className="error-box" role="alert">{error}</div>}
    <div className="nav-actions">{page > 0 && <button className="secondary" onClick={() => {setPage(p=>p-1);setError('');window.scrollTo({top:0,behavior:'smooth'})}}><ArrowLeft size={17}/> Zurück</button>}<span className="answered">{answeredCount} von 21 Fragen beantwortet</span>{page < sections.length - 1 ? <button className="primary" onClick={next}>Weiter <ArrowRight size={17}/></button> : <button className="primary" onClick={submit} disabled={status==='sending'}>{status==='sending'?'Wird gesendet…':'Umfrage absenden'} <ArrowRight size={17}/></button>}</div>
    <footer className="footer">Hochschule Bremerhaven <span>·</span> Master European Business Management <button onClick={onAdmin}>Admin-Zugang</button></footer>
  </main>;
}

function Admin({ onBack }) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const load = async (s) => {
    setLoading(true);
    const {data, error:e} = await supabase.from('survey_responses').select('id, created_at, answers').order('created_at',{ascending:false});
    if (e) setError(e.message); else setRows(data || []);
    setLoading(false);
  };
  const login = async (e) => {
    e.preventDefault(); setError('');
    if (!isSupabaseConfigured) {setError('Supabase ist noch nicht konfiguriert.');return;}
    const {data,error:e2} = await supabase.auth.signInWithPassword({email,password});
    if (e2) setError(e2.message); else {setSession(data.session); await load(data.session);}
  };
  const logout = async () => {await supabase.auth.signOut();setSession(null);setRows([])};
  const count = rows.length;
  const responseFor = (id) => rows.map(r => r.answers?.answers?.[id]).filter(v => v !== undefined && v !== null && v !== '');
  const distribution = (id, options) => options.map(name => ({name, value:responseFor(id).filter(v => Array.isArray(v) ? v.includes(name) : v === name).length}));
  const q4 = distribution('q4', questions.find(q=>q.id==='q4').options);
  const q5 = distribution('q5', questions.find(q=>q.id==='q5').options);
  if (!session) return <main className="admin-shell"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Zurück zur Umfrage</button><div className="login-card"><div className="brand-mark"><LockKeyhole size={22}/></div><p className="eyebrow">GESCHÜTZTER BEREICH</p><h1>Auswertung</h1><p>Bitte melde dich mit deinem zuvor in Supabase angelegten Admin-Konto an.</p><form onSubmit={login}><label>E-Mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Passwort<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary full" type="submit">Anmelden <ArrowRight size={16}/></button></form>{error && <div className="error-box">{error}</div>}</div></main>;
  return <main className="admin-shell"><div className="admin-heading"><div><p className="eyebrow">HOCHSCHULE BREMERHAVEN · EBM</p><h1>Umfrage-Dashboard</h1><p>Übersicht der eingegangenen Antworten</p></div><div className="admin-actions"><button className="secondary" onClick={()=>load(session)}><BarChart3 size={16}/> Aktualisieren</button><button className="secondary" onClick={logout}><LogOut size={16}/> Abmelden</button></div></div>
    {error && <div className="error-box">{error}</div>}
    <div className="stats-grid"><div className="stat-card"><span>Teilnahmen gesamt</span><strong>{count}</strong><small>Gespeicherte Fragebögen</small></div><div className="stat-card"><span>Letzte Teilnahme</span><strong className="date-stat">{count ? new Date(rows[0].created_at).toLocaleDateString('de-DE') : '–'}</strong><small>Datum der letzten Einsendung</small></div><div className="stat-card"><span>Fragen im Fragebogen</span><strong>21</strong><small>5 Themenbereiche</small></div></div>
    {loading ? <p>Lade Antworten …</p> : <div className="charts-grid"><div className="chart-card"><h3>Interesse am EBM-Master</h3><ResponsiveContainer width="100%" height={280}><BarChart data={q4} margin={{top:10,right:10,left:0,bottom:35}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" angle={-15} textAnchor="end" interval={0} height={65} tick={{fontSize:11}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#287c78" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div><div className="chart-card"><h3>Bevorzugter Studienort</h3><ResponsiveContainer width="100%" height={280}><BarChart data={q5} layout="vertical" margin={{left:15,right:15}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" allowDecimals={false}/><YAxis type="category" dataKey="name" width={155} tick={{fontSize:11}}/><Tooltip/><Bar dataKey="value" fill="#b68b52" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer></div></div>}
    <div className="table-card"><div className="table-heading"><div><h3>Einzelne Teilnahmen</h3><p>Antworten sind nur für angemeldete Admins sichtbar.</p></div><button className="secondary" onClick={()=>{const csv=['Zeitpunkt,'+questions.map(q=>'"'+q.title.replaceAll('"','""')+'"').join(',')];rows.forEach(r=>{const a=r.answers?.answers||{};csv.push([new Date(r.created_at).toISOString(),...questions.map(q=>JSON.stringify(a[q.id]??''))].join(','))});const blob=new Blob(['\\ufeff'+csv.join('\\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const x=document.createElement('a');x.href=url;x.download='ebm-umfrage-auswertung.csv';x.click();URL.revokeObjectURL(url)}}><Download size={16}/> CSV exportieren</button></div><div className="table-scroll"><table><thead><tr><th>Eingegangen</th><th>Semester</th><th>Interesse am EBM</th><th>Studienort</th><th>Infoveranstaltung</th></tr></thead><tbody>{rows.map(r=>{const a=r.answers?.answers||{};return <tr key={r.id}><td>{new Date(r.created_at).toLocaleString('de-DE')}</td><td>{a.q1||'–'}</td><td>{a.q4||'–'}</td><td>{a.q5||'–'}</td><td>{a.q20||'–'}</td></tr>})}{!rows.length && <tr><td colSpan="5">Noch keine Antworten vorhanden.</td></tr>}</tbody></table></div></div>
  </main>;
}

export default function App() {
  const [admin, setAdmin] = useState(false);
  return <><Header admin={admin} onAdmin={()=>setAdmin(v=>!v)}/>{admin ? <Admin onBack={()=>setAdmin(false)}/> : <Survey onAdmin={()=>setAdmin(true)}/>}</>;
}
