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

  const handleAddLead = async (parentName: string, phone: string, interestedSubject?: string) => {
    try {
      const created: Lead = await createLead({ parentName, phone, interestedSubject });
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

interface StudentsViewProps {
  data: DashboardData;
  onAddStudent: (payload: {
    fullName: string;
    parentName?: string;
    address?: string;
    phone?: string;
    emergencyContact?: string;
    school?: string;
    enrollmentDate?: string;
    status?: string;
  }) => void;
}

const StudentsView: React.FC<StudentsViewProps> = ({ data, onAddStudent }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    parentName: '',
    address: '',
    phone: '',
    emergencyContact: '',
    school: '',
    enrollmentDate: '',
    status: 'active'
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    onAddStudent({
      fullName: form.fullName.trim(),
      parentName: form.parentName.trim() || undefined,
      address: form.address.trim() || undefined,
      phone: form.phone.trim() || undefined,
      emergencyContact: form.emergencyContact.trim() || undefined,
      school: form.school.trim() || undefined,
      enrollmentDate: form.enrollmentDate || undefined,
      status: form.status
    });
    setForm({
      fullName: '',
      parentName: '',
      address: '',
      phone: '',
      emergencyContact: '',
      school: '',
      enrollmentDate: '',
      status: 'active'
    });
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Header + add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Students</h3>
          <p className="text-sm text-slate-600">Manage student profiles and enrollment details.</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Add Student
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Full Name</th>
              <th style={thStyle}>Parent</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>School</th>
              <th style={thStyle}>Enrollment</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.students.map(s => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td style={tdStyle}>{s.id}</td>
                <td style={tdStyle}>{s.fullName}</td>
                <td style={tdStyle}>{s.parentName || '-'}</td>
                <td style={tdStyle}>{s.phone || '-'}</td>
                <td style={tdStyle}>{s.school || '-'}</td>
                <td style={tdStyle}>{s.enrollmentDate ? s.enrollmentDate.slice(0, 10) : '-'}</td>
                <td style={tdStyle}>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                    (s.status || 'active') === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {s.status || 'active'}
                  </span>
                </td>
              </tr>
            ))}
            {data.students.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-3 text-center text-sm text-slate-400">
                  No students yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl border border-slate-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <h4 className="text-base font-semibold text-slate-900">Add New Student</h4>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 grid gap-4 grid-cols-1 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
                <input
                  value={form.fullName}
                  onChange={e => handleChange('fullName', e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Parent Name</label>
                <input
                  value={form.parentName}
                  onChange={e => handleChange('parentName', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={e => handleChange('phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Emergency Contact</label>
                <input
                  value={form.emergencyContact}
                  onChange={e => handleChange('emergencyContact', e.target.value)}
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
                <label className="block text-xs font-medium text-slate-600 mb-1">Enrollment Date</label>
                <input
                  type="date"
                  value={form.enrollmentDate}
                  onChange={e => handleChange('enrollmentDate', e.target.value)}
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
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={e => handleChange('address', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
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
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

interface SubjectsViewProps {
  data: DashboardData;
  onAddSubject: (name: string, fee: number) => void;
}

const SubjectsView: React.FC<SubjectsViewProps> = ({ data, onAddSubject }) => {
  const [name, setName] = useState('');
  const [fee, setFee] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const feeNumber = parseFloat(fee);
    if (!name.trim() || isNaN(feeNumber)) return;
    onAddSubject(name.trim(), feeNumber);
    setName('');
    setFee('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 items-end">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">Subject name</label>
          <input
            placeholder="Subject name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">Standard fee</label>
          <input
            placeholder="Standard fee"
            value={fee}
            onChange={e => setFee(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Add
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Standard Fee</th>
            </tr>
          </thead>
          <tbody>
            {data.subjects.map(s => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td style={tdStyle}>{s.id}</td>
                <td style={tdStyle}>{s.name}</td>
                <td style={tdStyle}>{s.standardFee ?? '-'}</td>
              </tr>
            ))}
            {data.subjects.length === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-3 text-center text-sm text-slate-400">
                  No subjects yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface LeadsViewProps {
  data: DashboardData;
  onAddLead: (parentName: string, phone: string, interestedSubject?: string) => void;
}

const LeadsView: React.FC<LeadsViewProps> = ({ data, onAddLead }) => {
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !phone.trim()) return;
    onAddLead(parentName.trim(), phone.trim(), subject.trim() || undefined);
    setParentName('');
    setPhone('');
    setSubject('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 items-end">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">Parent name</label>
          <input
            value={parentName}
            onChange={e => setParentName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
          <input
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">Interested subject</label>
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Add
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Parent</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>Interested Subject</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.leads.map(l => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td style={tdStyle}>{l.id}</td>
                <td style={tdStyle}>{l.parentName}</td>
                <td style={tdStyle}>{l.phone}</td>
                <td style={tdStyle}>{l.interestedSubject}</td>
                <td style={tdStyle}>{l.status}</td>
              </tr>
            ))}
            {data.leads.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-3 text-center text-sm text-slate-400">
                  No leads yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface TeachersViewProps {
  data: DashboardData;
  onAddTeacher: (payload: {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    joiningDate?: string;
    status?: string;
  }) => void;
}

const TeachersView: React.FC<TeachersViewProps> = ({ data, onAddTeacher }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    joiningDate: '',
    status: 'active'
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAddTeacher({
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      address: form.address.trim() || undefined,
      joiningDate: form.joiningDate || undefined,
      status: form.status
    });
    setForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      joiningDate: '',
      status: 'active'
    });
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Teachers</h3>
          <p className="text-sm text-slate-600">Manage teacher profiles and assignments.</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Add Teacher
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Joining Date</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.teachers.map(t => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td style={tdStyle}>{t.id}</td>
                <td style={tdStyle}>{t.name}</td>
                <td style={tdStyle}>{t.phone || '-'}</td>
                <td style={tdStyle}>{t.email || '-'}</td>
                <td style={tdStyle}>{t.joiningDate ? t.joiningDate.slice(0, 10) : '-'}</td>
                <td style={tdStyle}>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                    (t.status || 'active') === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {t.status || 'active'}
                  </span>
                </td>
              </tr>
            ))}
            {data.teachers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-3 text-center text-sm text-slate-400">
                  No teachers yet.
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
              <h4 className="text-base font-semibold text-slate-900">Add New Teacher</h4>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 grid gap-4 grid-cols-1 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
                <input
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={e => handleChange('phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={e => handleChange('address', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Joining Date</label>
                <input
                  type="date"
                  value={form.joiningDate}
                  onChange={e => handleChange('joiningDate', e.target.value)}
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
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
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
                  Save Teacher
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
