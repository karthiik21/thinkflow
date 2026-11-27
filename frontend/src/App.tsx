import { createContext, useContext, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Brain, ListChecks, History as HistoryIconLucide, LogOut, ChevronRight, Timer, Trophy, Target, Menu, X } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css';

const apiUrl = import.meta.env.VITE_API_URL?.trim();
axios.defaults.baseURL = apiUrl || (import.meta.env.DEV ? 'http://localhost:5000' : '');
axios.defaults.withCredentials = true;

type UserData = { id: string; username: string; email: string; createdAt?: string };
const AuthContext = createContext<any>({
  user: null, loading: true, refresh: async () => {}, logout: async () => {}
});

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try { const { data } = await axios.get('/api/auth/me'); setUser(data.data); }
    catch { setUser(null); }
    finally { setLoading(false); }
  };
  const logout = async () => {
    await axios.post('/api/auth/logout');
    setUser(null);
  };
  useEffect(() => { refresh(); }, []);
  return <AuthContext.Provider value={{ user, loading, refresh, logout }}>{children}</AuthContext.Provider>;
}

function useAuth() { return useContext(AuthContext); }

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading ThinkFlow...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function Nav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate('/'); };
  return (
    <nav className="nav">
      <Link className="brand" to="/"><span className="brand-mark"><Brain size={22} /></span><b>ThinkFlow</b></Link>
      <button className="menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <div className={`nav-links ${open ? 'open' : ''}`}>
        <Link to="/about" onClick={() => setOpen(false)}>About</Link>
        {user ? <>
          <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
          <Link to="/categories" onClick={() => setOpen(false)}>Quizzes</Link>
          <Link to="/history" onClick={() => setOpen(false)}>History</Link>
          <Link to="/profile" onClick={() => setOpen(false)}>Profile</Link>
          <button className="nav-login" onClick={signOut}><LogOut size={16} /> Logout</button>
        </> : <>
          <Link className="nav-login" to="/login" onClick={() => setOpen(false)}>Log in</Link>
          <Link className="nav-cta" to="/register" onClick={() => setOpen(false)}>Get Started</Link>
        </>}
      </div>
    </nav>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return <><Nav /><motion.main initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }} className="page">{children}</motion.main></>;
}

function Home() {
  const categories = ['Programming', 'Web Development', 'Cybersecurity', 'Database Management'];
  return <Page><section className="hero">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">THINK FASTER. LEARN SMARTER.</span>
      <h1>Challenge Your Mind.<br /><span>Unlock Your Potential.</span></h1>
      <p className="hero-copy">Build knowledge, sharpen your thinking, and turn every quiz into measurable progress.</p>
      <div className="hero-actions"><Link className="primary" to="/categories">Start Learning <ChevronRight size={18} /></Link><Link className="secondary" to="/about">Explore ThinkFlow</Link></div>
    </motion.div>
  </section>
  <section className="section"><p className="section-label">POPULAR CATEGORIES</p><h2>Choose your next challenge</h2>
    <div className="category-grid">{categories.map((name, i) => <motion.div whileHover={{ y: -8 }} className="category-card" key={name}><span className={`icon-badge c${i}`}>{i + 1}</span><h3>{name}</h3><p>10-question challenges across three difficulty levels.</p></motion.div>)}</div>
  </section>
  <section className="stats-strip"><div><b>240+</b><span>Quiz questions</span></div><div><b>8</b><span>Categories</span></div><div><b>3</b><span>Difficulty levels</span></div></section></Page>;
}

function About() {
  return <Page><section className="about"><span className="eyebrow">ABOUT THINKFLOW</span><h1>Practice with purpose.</h1><p>ThinkFlow is a focused learning platform that combines beautiful quizzes, instant feedback, and meaningful analytics.</p>
    <div className="feature-grid"><article><Target /><h3>Clear objectives</h3><p>Practice exactly the skills you want to strengthen.</p></article><article><Timer /><h3>Real challenge</h3><p>Timed attempts build focus and confidence.</p></article><article><Trophy /><h3>Visible progress</h3><p>Track scores and performance across every category.</p></article></div></section></Page>;
}

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await axios.post(`/api/auth/${mode}`, form);
      await refresh(); navigate('/dashboard');
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
    } catch (error: any) {
      const missingProductionApi = import.meta.env.PROD && !apiUrl;
      toast.error(missingProductionApi
        ? 'Authentication service is not configured. Set VITE_API_URL in Vercel to your backend URL.'
        : error.response?.data?.message || 'Authentication failed');
    }
    finally { setBusy(false); }
  };
  return <Page><div className="auth-wrap"><motion.form onSubmit={submit} className="auth-card" initial={{ scale: .97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
    <div className="auth-logo"><Brain /></div><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    {mode === 'register' && <label>Username<input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></label>}
    <label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
    <label>Password<input type="password" minLength={mode === 'register' ? 8 : 1} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
    {mode === 'register' && <label>Confirm Password<input type="password" required value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} /></label>}
    <button className="primary full" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    <p className="auth-switch">{mode === 'login' ? 'New to ThinkFlow?' : 'Already have an account?'} <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create account' : 'Log in'}</Link></p>
  </motion.form></div></Page>;
}

function Dashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { axios.get('/api/users/dashboard-stats').then(r => setData(r.data.data)).catch(() => toast.error('Could not load dashboard')); }, []);
  if (!data) return <Page><div className="loading">Loading dashboard...</div></Page>;
  return <Page><div className="page-head"><div><p className="section-label">PERSONAL DASHBOARD</p><h1>Welcome, {data.username}</h1></div><Link className="primary" to="/categories">Take a quiz</Link></div>
    <div className="metric-grid"><Metric icon={<ListChecks />} label="Available quizzes" value={data.totalAvailable} /><Metric icon={<Trophy />} label="Completed" value={data.completedQuizzes} /><Metric icon={<Target />} label="Average" value={`${data.averagePercentage}%`} /><Metric icon={<Brain />} label="Highest" value={`${data.highestPercentage}%`} /></div>
    <div className="chart-grid"><div className="panel"><h3>Performance by difficulty</h3><ResponsiveContainer width="100%" height={230}><BarChart data={data.byDifficulty}><XAxis dataKey="difficulty" /><YAxis domain={[0,100]} /><Tooltip /><Bar dataKey="average" fill="#8B5CF6" radius={[8,8,0,0]} /></BarChart></ResponsiveContainer></div><div className="panel"><h3>Category performance</h3><ResponsiveContainer width="100%" height={230}><BarChart data={data.categories} layout="vertical"><XAxis type="number" domain={[0,100]} /><YAxis type="category" dataKey="category" width={115} /><Tooltip /><Bar dataKey="average" fill="#22D3EE" radius={[0,8,8,0]} /></BarChart></ResponsiveContainer></div></div></Page>;
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) {
  return <motion.div whileHover={{ y: -4 }} className="metric"><span>{icon}</span><div><p>{label}</p><b>{value}</b></div></motion.div>;
}

function Categories() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  useEffect(() => { axios.get('/api/quizzes').then(r => setQuizzes(r.data.data)).catch(() => toast.error('Could not load quizzes')); }, []);
  const categories = [...new Set(quizzes.map(q => q.category))];
  return <Page><div className="page-head"><div><p className="section-label">QUIZ CATEGORIES</p><h1>Choose a challenge</h1></div></div>
    <div className="category-grid quiz-grid">{categories.map((category, i) => {
      const rows = quizzes.filter(q => q.category === category);
      return <motion.article whileHover={{ y: -8, rotateX: 2 }} className="category-card" key={String(category)}>
        <span className={`icon-badge c${i % 4}`}>{i + 1}</span><h3>{String(category)}</h3><p>{rows[0]?.description}</p>
        <div className="difficulty-links">{rows.map(q => <Link key={q._id} to={`/quiz/${q._id}`}>{q.difficulty}<ChevronRight size={14} /></Link>)}</div>
      </motion.article>;
    })}</div></Page>;
}

function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState<any>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [seconds, setSeconds] = useState(900);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get(`/api/quizzes/${id}/questions`).then(r => { setPayload(r.data.data); setSeconds(900); }).catch(e => toast.error(e.response?.data?.message || 'Could not start quiz'));
  }, [id]);
  useEffect(() => {
    if (!payload) return;
    const timer = window.setInterval(() => setSeconds(s => {
      if (s <= 1) { window.clearInterval(timer); submitQuiz(true); return 0; }
      return s - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [payload]);

  const submitQuiz = async (automatic = false) => {
    if (submitting) return;
    if (!automatic && !window.confirm('Submit this quiz now?')) return;
    setSubmitting(true);
    try {
      const formatted = Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer }));
      const { data } = await axios.post(`/api/quizzes/${id}/submit`, { attemptId: payload.attemptId, answers: formatted });
      navigate(`/result/${data.data.id}`);
    } catch (e: any) { toast.error(e.response?.data?.message || 'Submission failed'); setSubmitting(false); }
  };
  if (!payload) return <Page><div className="loading">Preparing quiz...</div></Page>;
  const question = payload.questions[index];
  const minutes = Math.floor(seconds / 60);
  return <Page><div className="quiz-layout"><aside className="question-nav"><h3>Questions</h3><div>{payload.questions.map((q: any, i: number) => <button key={q.id} className={`${i === index ? 'active' : ''} ${answers[q.id] !== undefined ? 'answered' : ''}`} onClick={() => setIndex(i)}>{i + 1}</button>)}</div></aside>
    <section className="quiz-card"><div className="quiz-meta"><span>{payload.questions[index].category} • {payload.questions[index].difficulty}</span><b className={seconds < 120 ? 'danger' : ''}><Timer size={18} /> {minutes}:{String(seconds % 60).padStart(2,'0')}</b></div>
      <div className="progress"><span style={{ width: `${((index + 1) / payload.questions.length) * 100}%` }} /></div>
      <motion.div key={question.id} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }}><p>Question {index + 1} of {payload.questions.length}</p><h2>{question.questionText}</h2>
      <div className="options">{question.options.map((option: string, i: number) => <button key={option} className={answers[question.id] === i ? 'selected' : ''} onClick={() => setAnswers({ ...answers, [question.id]: i })}><span>{String.fromCharCode(65 + i)}</span>{option}</button>)}</div></motion.div>
      <div className="quiz-actions"><button className="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>{index < payload.questions.length - 1 ? <button className="primary" onClick={() => setIndex(index + 1)}>Next</button> : <button className="primary" disabled={submitting} onClick={() => submitQuiz(false)}>{submitting ? 'Submitting...' : 'Submit Quiz'}</button>}</div>
    </section></div></Page>;
}

function ResultPage() {
  const { id } = useParams();
  const [result, setResult] = useState<any>(null);
  useEffect(() => { axios.get(`/api/results/${id}`).then(r => setResult(r.data.data)).catch(() => toast.error('Could not load result')); }, [id]);
  if (!result) return <Page><div className="loading">Loading results...</div></Page>;
  const passed = result.percentage >= 60;
  return <Page><div className="result-head"><motion.div initial={{ scale: .7 }} animate={{ scale: 1 }} className={`score-ring ${passed ? 'pass' : 'fail'}`}><b>{result.percentage}%</b><span>{passed ? 'PASSED' : 'KEEP PRACTICING'}</span></motion.div><div><p className="section-label">QUIZ RESULTS</p><h1>{result.category}</h1><p>{result.score} correct out of {result.totalQuestions}</p></div></div>
    <div className="result-actions"><Link className="primary" to={`/quiz/${result.quizId}`}>Retry Quiz</Link><Link className="secondary" to="/categories">Back to Categories</Link><Link className="secondary" to="/history">View History</Link></div>
    <div className="review-list">{result.answers.map((a: any, i: number) => <article className={a.isCorrect ? 'correct' : 'incorrect'} key={a.questionId}><h3>{i + 1}. {a.questionText}</h3><p><b>Your answer:</b> {a.selectedAnswer === null ? 'Not answered' : a.options[a.selectedAnswer]}</p><p><b>Correct answer:</b> {a.options[a.correctAnswer]}</p><p className="explanation">{a.explanation}</p></article>)}</div></Page>;
}

function History() {
  const [data, setData] = useState<any>(null);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  useEffect(() => { axios.get('/api/results/my-results', { params: { page, sort, limit: 10 } }).then(r => setData(r.data.data)).catch(() => toast.error('Could not load history')); }, [page, sort]);
  return <Page><div className="page-head"><div><p className="section-label">QUIZ HISTORY</p><h1>Your progress</h1></div><select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="highest">Highest score</option></select></div>
    {!data ? <div className="loading">Loading history...</div> : data.items.length === 0 ? <div className="empty"><HistoryIcon /><h2>No attempts yet</h2><Link className="primary" to="/categories">Take your first quiz</Link></div> : <><div className="history-table"><table><thead><tr><th>Category</th><th>Difficulty</th><th>Score</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>{data.items.map((r: any) => <tr key={r._id}><td>{r.category}</td><td>{r.difficulty}</td><td>{r.percentage}%</td><td><span className={r.percentage >= 60 ? 'status pass' : 'status fail'}>{r.percentage >= 60 ? 'Passed' : 'Not passed'}</span></td><td>{new Date(r.completedAt).toLocaleDateString()}</td><td><Link to={`/result/${r._id}`}>View</Link></td></tr>)}</tbody></table></div><div className="quiz-actions"><button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {data.pages}</span><button className="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div></>}</Page>;
}

function HistoryIcon() { return <HistoryIconLucide size={42} />; }

function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [username, setUsername] = useState('');
  useEffect(() => { axios.get('/api/users/profile').then(r => { setProfile(r.data.data); setUsername(r.data.data.username); }); }, []);
  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put('/api/users/profile', { username });
      toast.success('Profile updated');
      setProfile({ ...profile, username });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };
  return <Page>{!profile ? <div className="loading">Loading profile...</div> : <><div className="page-head"><div><p className="section-label">USER PROFILE</p><h1>{profile.username}</h1></div></div><div className="profile-grid"><section className="panel"><h3>Account</h3><p><b>Email</b><br />{profile.email}</p><p><b>Member since</b><br />{new Date(profile.createdAt).toLocaleDateString()}</p><form onSubmit={saveProfile} className="profile-form"><label>Username<input value={username} onChange={e => setUsername(e.target.value)} /></label><button type="submit" className="primary">Save changes</button></form></section><section className="panel"><h3>Performance summary</h3><div className="profile-metrics"><div><b>{profile.totalAttempts}</b><span>Attempts</span></div><div><b>{profile.completedQuizzes}</b><span>Quizzes completed</span></div><div><b>{profile.averageScore}%</b><span>Average</span></div><div><b>{profile.highestScore}%</b><span>Highest</span></div></div></section></div></>}</Page>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><Toaster position="top-right" /><Routes>
    <Route path="/" element={<Home />} /><Route path="/about" element={<About />} />
    <Route path="/login" element={<AuthPage mode="login" />} /><Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
    <Route path="/categories" element={<Protected><Categories /></Protected>} />
    <Route path="/quiz/:id" element={<Protected><QuizPage /></Protected>} />
    <Route path="/result/:id" element={<Protected><ResultPage /></Protected>} />
    <Route path="/history" element={<Protected><History /></Protected>} />
    <Route path="/profile" element={<Protected><Profile /></Protected>} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></BrowserRouter></AuthProvider>;
}
