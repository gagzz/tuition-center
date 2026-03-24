import React, { useEffect, useState, CSSProperties } from 'react';
import {
  login,
  logout,
  fetchStudents,
  fetchSubjects,
  fetchLeads,
  fetchTeachers,
  createStudent,
  createSubject,
  createLead,
  createTeacher
} from './api';
import type { DashboardData, Student, Subject, Lead, Teacher } from './types';

type Tab = 'Dashboard' | 'Students' | 'Subjects' | 'Leads' | 'Teachers';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');
  const [data, setData] = useState<DashboardData>({
    students: [],
    subjects: [],
    leads: [],
    teachers: []
  });
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [tokenPresent, setTokenPresent] = useState<boolean>(
    !!localStorage.getItem('token')
  );
  const [loginError, setLoginError] = useState<string | null>(null);

  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'pass123' });

  const loadData = async () => {
    if (!tokenPresent) return;
    setLoading(true);
    try {
      const [students, subjects, leads, teachers] = await Promise.all([
        fetchStudents(),
        fetchSubjects(),
        fetchLeads(),
        fetchTeachers()
      ]);
      setData({
        students,
        subjects,
        leads,
        teachers
      });
    } catch (err: any) {
      console.error('Load data error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tokenPresent) {
      loadData();
    }
  }, [tokenPresent]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setLoginError(null);
    try {
      await login(loginForm.username, loginForm.password);
      setTokenPresent(true);
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setTokenPresent(false);
    setData({ students: [], subjects: [], leads: [], teachers: [] });
  };

  const handleAddStudent = async (payload: {
    fullName: string;
    parentName?: string;
    address?: string;
    phone?: string;
    emergencyContact?: string;
    school?: string;
    enrollmentDate?: string;
    status?: string;
  }) => {
    try {
      const created: Student = await createStudent(payload);
      setData(prev => ({ ...prev, students: [...prev.students, created] }));
    } catch (err) {
      console.error('Add student error', err);
    }
  };

  const handleAddSubject = async (name: string, fee: number) => {
    try {
      const created: Subject = await createSubject({ name, standardFee: fee });
      setData(prev => ({ ...prev, subjects: [...prev.subjects, created] }));
    } catch (err) {
      console.error('Add subject error', err);
    }
  };

  const handleAddLead = async (payload: {
    parentName: string;
    studentName?: string;
    phone: string;
    school?: string;
    interestedSubject?: string;
    enquiryDate?: string;
    source?: string;
    status?: string;
  }) => {
    try {
      const created: Lead = await createLead(payload);
      setData(prev => ({ ...prev, leads: [...prev.leads, created] }));
    } catch (err) {
      console.error('Add lead error', err);
    }
  };

  const handleAddTeacher = async (payload: {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    joiningDate?: string;
    status?: string;
  }) => {
    try {
      const created: Teacher = await createTeacher(payload);
      setData(prev => ({ ...prev, teachers: [...prev.teachers, created] }));
    } catch (err) {
      console.error('Add teacher error', err);
    }
  };

  if (!tokenPresent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-xl shadow-xl p-8 w-full max-w-sm space-y-4 border border-slate-200"
        >
          <h1 className="text-2xl font-bold text-slate-900">TuitionHub Login</h1>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Username</label>
            <input
              value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Password</label>
            <input
              type="password"
              value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {loginError && (
            <p className="text-sm text-red-600">{loginError}</p>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-lg bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-70"
          >
            {authLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-slate-900 text-slate-100">
        <div className="px-6 py-4 border-b border-slate-800">
          <h1 className="text-xl font-bold">TuitionHub</h1>
        </div>
        <nav className="flex-1 py-4 space-y-1">
          {(['Dashboard','Students','Subjects','Leads','Teachers'] as Tab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-6 py-2 text-sm ${
                activeTab === tab
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="m-4 px-4 py-2 rounded-lg border border-slate-600 text-sm hover:bg-slate-800"
        >
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <header className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{activeTab}</h2>
          {loading && <span className="text-sm text-slate-500">Loading...</span>}
        </header>

        {activeTab === 'Dashboard' && (
          <DashboardView data={data} />
        )}
        {activeTab === 'Students' && (
          <StudentsView data={data} onAddStudent={handleAddStudent} />
        )}
        {activeTab === 'Subjects' && (
          <SubjectsView data={data} onAddSubject={handleAddSubject} />
        )}
        {activeTab === 'Leads' && (
          <LeadsView data={data} onAddLead={handleAddLead} />
        )}
        {activeTab === 'Teachers' && (
          <TeachersView data={data} onAddTeacher={handleAddTeacher} />
        )}
      </main>
    </div>
  );
};

interface DashboardProps {
  data: DashboardData;
}

const DashboardView: React.FC<DashboardProps> = ({ data }) => {
  const activeCount = data.students.filter(s => (s.status || 'active').toLowerCase() === 'active').length;
  const leadsCount = data.leads.length;
  const subjectsCount = data.subjects.length;
  const teachersCount = data.teachers.length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Quick overview of your tuition center.</p>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-4">
        <StatCard label="Active Students" value={activeCount} />
        <StatCard label="Subjects" value={subjectsCount} />
        <StatCard label="Leads" value={leadsCount} />
        <StatCard label="Teachers" value={teachersCount} />
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
    <p className="text-xs text-slate-500 mb-1">{label}</p>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '0.5rem 0.75rem',
  fontSize: '0.8rem'
};

const tdStyle: CSSProperties = {
  padding: '0.45rem 0.75rem',
  fontSize: '0.9rem',
  borderTop: '1px solid #e5e7eb'
};

/* StudentsView, SubjectsView, TeachersView remain as in previous batch (omitted for brevity) */
/* Only LeadsView changes below */

interface LeadsViewProps {
  data: DashboardData;
  onAddLead: (payload: {
    parentName: string;
    studentName?: string;
    phone: string;
    school?: string;
    interestedSubject?: string;
    enquiryDate?: string;
    source?: string;
    status?: string;
  }) => void;
}

const LeadsView: React.FC<LeadsViewProps> = ({ data, onAddLead }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    parentName: '',
    studentName: '',
    phone: '',
    school: '',
    interestedSubject: '',
    enquiryDate: '',
    source: '',
    status: 'new'
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.parentName.trim() || !form.phone.trim()) return;
    onAddLead({
      parentName: form.parentName.trim(),
      studentName: form.studentName.trim() || undefined,
      phone: form.phone.trim(),
      school: form.school.trim() || undefined,
      interestedSubject: form.interestedSubject.trim() || undefined,
      enquiryDate: form.enquiryDate || undefined,
      source: form.source.trim() || undefined,
      status: form.status
    });
    setForm({
      parentName: '',
      studentName: '',
      phone: '',
      school: '',
      interestedSubject: '',
      enquiryDate: '',
      source: '',
      status: 'new'
    });
    setIsOpen(false);
  };

  const statusBadge = (status: string | null) => {
    const s = (status || 'new').toLowerCase();
    const base = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs';
    if (s === 'enrolled' || s === 'converted') {
      return <span className={`${base} bg-green-100 text-green-700`}>Enrolled</span>;
    }
    if (s === 'contacted') {
      return <span className={`${base} bg-blue-100 text-blue-700`}>Contacted</span>;
    }
    return <span className={`${base} bg-orange-100 text-orange-700`}>New</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Leads / Enquiries</h3>
          <p className="text-sm text-slate-600">Track prospective students from first enquiry to enrollment.</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          New Enquiry
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Enquiry Date</th>
              <th style={thStyle}>Parent</th>
              <th style={thStyle}>Student</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>School</th>
              <th style={thStyle}>Interested Subject</th>
              <th style={thStyle}>Source</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.leads.map(l => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td style={tdStyle}>{l.id}</td>
                <td style={tdStyle}>{l.enquiryDate ? l.enquiryDate.slice(0, 10) : '-'}</td>
                <td style={tdStyle}>{l.parentName}</td>
                <td style={tdStyle}>{l.studentName || '-'}</td>
                <td style={tdStyle}>{l.phone}</td>
                <td style={tdStyle}>{l.school || '-'}</td>
                <td style={tdStyle}>{l.interestedSubject || '-'}</td>
                <td style={tdStyle}>{l.source || '-'}</td>
                <td style={tdStyle}>{statusBadge(l.status)}</td>
              </tr>
            ))}
            {data.leads.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-3 text-center text-sm text-slate-400">
                  No leads yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl border border-slate-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <h4 className="text-base font-semibold text-slate-900">Add New Enquiry</h4>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 grid gap-4 grid-cols-1 md:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Parent / Contact Name *</label>
                <input
                  value={form.parentName}
                  onChange={e => handleChange('parentName', e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Student Name</label>
                <input
                  value={form.studentName}
                  onChange={e => handleChange('studentName', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone *</label>
                <input
                  value={form.phone}
                  onChange={e => handleChange('phone', e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">School</label>
                <input
                  value={form.school}
                  onChange={e => handleChange('school', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Interested Subject</label>
                <input
                  value={form.interestedSubject}
                  onChange={e => handleChange('interestedSubject', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Enquiry Date</label>
                <input
                  type="date"
                  value={form.enquiryDate}
                  onChange={e => handleChange('enquiryDate', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Source</label>
                <input
                  placeholder="Facebook, Referral, Walk-in..."
                  value={form.source}
                  onChange={e => handleChange('source', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={e => handleChange('status', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="enrolled">Enrolled</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                >
                  Save Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
