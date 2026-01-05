
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole } from './types';
import Navbar from './components/Navbar';
import JobList from './pages/JobList';
import JobDetail from './pages/JobDetail';
import Apply from './pages/Apply';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import { api } from './services/api';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('jq_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('jq_current_user');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, [token]);

  const handleLoginSuccess = (userData: User, userToken: string) => {
    localStorage.setItem('jq_token', userToken);
    localStorage.setItem('jq_current_user', JSON.stringify(userData));
    setUser(userData);
    setToken(userToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('jq_token');
    localStorage.removeItem('jq_current_user');
    setUser(null);
    setToken(null);
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8 max-w-7xl">
          <Routes>
            <Route path="/" element={<JobList />} />
            
            <Route 
              path="/login" 
              element={user ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} />} 
            />
            
            <Route 
              path="/register" 
              element={user ? <Navigate to="/" /> : <Register onLoginSuccess={handleLoginSuccess} />} 
            />

            <Route 
              path="/jobs/:id" 
              element={<JobDetail token={token} userRole={user?.role} />} 
            />

            <Route 
              path="/apply/:id" 
              element={
                user?.role === UserRole.MEMBER ? <Apply user={user} token={token} /> : <Navigate to="/login" />
              } 
            />

            <Route 
              path="/my-applications" 
              element={
                token && user?.role === UserRole.MEMBER ? <UserApplications token={token} /> : <Navigate to="/login" />
              } 
            />

            <Route 
              path="/admin" 
              element={
                user?.role === UserRole.ADMIN ? <AdminDashboard token={token} /> : <Navigate to="/" />
              } 
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="bg-white border-t border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
            <p>&copy; {new Date().getFullYear()} JobQuest Portal. All rights reserved.</p>
            <p className="mt-2">Made with excellence for aspiring professionals.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
};

// Internal Page for User Applications to keep file structure lean
const UserApplications: React.FC<{ token: string }> = ({ token }) => {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApps = async () => {
      const res = await api.getApplications(token);
      if (res.success) setApps(res.data!);
      setLoading(false);
    };
    fetchApps();
  }, [token]);

  if (loading) return <div>Loading applications...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
      {apps.length > 0 ? (
        <div className="grid gap-6">
          {apps.map(app => (
            <div key={app.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{app.jobTitle}</h3>
                <p className="text-sm text-slate-500">Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-full">{app.status}</span>
                <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-sm font-semibold">View Resume</a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200 text-slate-500">
          You haven't applied to any jobs yet.
        </div>
      )}
    </div>
  );
};

export default App;
