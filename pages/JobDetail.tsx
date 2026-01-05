
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Job, UserRole } from '../types';

interface JobDetailProps {
  token: string | null;
  userRole?: UserRole;
}

const JobDetail: React.FC<JobDetailProps> = ({ token, userRole }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchJob = async () => {
      if (id) {
        const response = await api.getJobById(id, token);
        if (response.success && response.data) {
          setJob(response.data);
        } else {
          setError(response.message);
        }
      }
      setLoading(false);
    };
    fetchJob();
  }, [id, token, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Oops! {error || 'Job not found'}</h2>
        <Link to="/" className="text-indigo-600 font-medium">Back to job listings</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-8 py-10 border-b border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 mb-2">
                {job.type}
              </span>
              <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
              <div className="flex items-center text-slate-600 gap-4">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                  {job.company}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {job.location}
                </span>
                <span className="font-semibold text-indigo-600">{job.salary}</span>
              </div>
            </div>
            {userRole === UserRole.MEMBER && (
              <Link
                to={`/apply/${job.id}`}
                className="inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Apply for this position
              </Link>
            )}
            {userRole === UserRole.ADMIN && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-amber-800 text-sm italic">
                Admins view details only. Application disabled.
              </div>
            )}
          </div>
        </div>

        <div className="p-8 space-y-8">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Job Description</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Requirements</h2>
            <ul className="list-disc list-inside space-y-2 text-slate-700">
              {job.requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
