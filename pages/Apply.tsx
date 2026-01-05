
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { User, Job } from '../types';

interface ApplyProps {
  user: User | null;
  token: string | null;
}

const Apply: React.FC<ApplyProps> = ({ user, token }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    resumeUrl: '',
    coverLetter: ''
  });

  useEffect(() => {
    if (!token || !user) {
      navigate('/login');
      return;
    }

    const fetchJob = async () => {
      if (id) {
        const response = await api.getJobById(id, token);
        if (response.success && response.data) {
          setJob(response.data);
        } else {
          setError('Job not found');
        }
      }
      setLoading(false);
    };
    fetchJob();
  }, [id, token, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !user || !job) return;

    setSubmitting(true);
    const response = await api.applyToJob({
      jobId: job.id,
      jobTitle: job.title,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      ...formData
    }, token);

    if (response.success) {
      alert('Application submitted successfully!');
      navigate('/my-applications');
    } else {
      setError(response.message);
    }
    setSubmitting(false);
  };

  if (loading) return <div className="text-center py-20">Loading application...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Apply for {job?.title}</h1>
          <p className="text-slate-600">Apply to {job?.company} for the {job?.location} office.</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Resume URL</label>
            <input
              type="url"
              required
              className="block w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-900"
              placeholder="https://dropbox.com/my-resume.pdf"
              value={formData.resumeUrl}
              onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
            />
            <p className="mt-2 text-xs text-slate-500">Link to your resume file (Google Drive, Dropbox, etc.)</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Cover Letter</label>
            <textarea
              required
              rows={6}
              className="block w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-900"
              placeholder="Tell us why you are a great fit for this role..."
              value={formData.coverLetter}
              onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-slate-600 font-medium px-6 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-50 transition-all"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Apply;
