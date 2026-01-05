
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Job, User, UserRole, Application } from '../types';

interface AdminDashboardProps {
  token: string | null;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ token }) => {
  const [activeTab, setActiveTab] = useState<'jobs' | 'users' | 'applications'>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState<Partial<Job> | null>(null);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    const [jobsRes, usersRes, appsRes] = await Promise.all([
      api.getJobs(),
      api.getUsers(token),
      api.getApplications(token)
    ]);
    if (jobsRes.success) setJobs(jobsRes.data!);
    if (usersRes.success) setUsers(usersRes.data!);
    if (appsRes.success) setApps(appsRes.data!);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDeleteJob = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this job?')) return;
    const res = await api.deleteJob(id, token);
    if (res.success) fetchData();
  };

  const handleDeleteUser = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this user?')) return;
    const res = await api.deleteUser(id, token);
    if (res.success) fetchData();
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingJob) return;

    let res;
    if (editingJob.id) {
      res = await api.updateJob(editingJob.id, editingJob, token);
    } else {
      res = await api.createJob(editingJob, token);
    }

    if (res.success) {
      setShowModal(false);
      setEditingJob(null);
      fetchData();
    }
  };

  if (loading) return <div className="text-center py-20">Loading administration...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Control Center</h1>
          <p className="text-slate-600">Manage your portal's data and user base.</p>
        </div>
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          {(['jobs', 'applications', 'users'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === tab ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {activeTab === 'jobs' && (
          <div>
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">Live Vacancies</h2>
              <button
                onClick={() => { setEditingJob({ title: '', company: '', location: '', type: 'Full-time', salary: '', description: '', requirements: [] }); setShowModal(true); }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700"
              >
                + Post New Job
              </button>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Job Details</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Posted At</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{job.title}</div>
                      <div className="text-sm text-slate-500">{job.company} • {job.location}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">{job.type}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(job.postedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => { setEditingJob(job); setShowModal(true); }} className="text-indigo-600 hover:text-indigo-900 font-bold text-sm">Edit</button>
                      <button onClick={() => handleDeleteJob(job.id)} className="text-red-600 hover:text-red-900 font-bold text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'applications' && (
          <div>
             <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">Received Applications</h2>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Applicant</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Job Applied</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Resume</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {apps.map(app => (
                  <tr key={app.id}>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{app.userName}</div>
                      <div className="text-xs text-slate-500">{app.userEmail}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-700">{app.jobTitle}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        app.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-indigo-600 text-sm font-bold">View File</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">System Users</h2>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{u.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        u.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.email !== 'admin@example.com' && (
                        <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:text-red-900 font-bold text-sm">Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-900">{editingJob?.id ? 'Edit Job' : 'Post New Job'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSaveJob} className="p-8 grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Job Title</label>
                <input required className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.title} onChange={e => setEditingJob({...editingJob, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Company</label>
                <input required className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.company} onChange={e => setEditingJob({...editingJob, company: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Location</label>
                <input required className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.location} onChange={e => setEditingJob({...editingJob, location: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Salary Range</label>
                <input required className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.salary} onChange={e => setEditingJob({...editingJob, salary: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Job Type</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.type} onChange={e => setEditingJob({...editingJob, type: e.target.value as any})}>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                <textarea required rows={4} className="w-full px-4 py-2 border border-slate-300 rounded-lg" value={editingJob?.description} onChange={e => setEditingJob({...editingJob, description: e.target.value})} />
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border border-slate-300 rounded-lg font-bold text-slate-600">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">Save Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
