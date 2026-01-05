
import { User, Job, Application, UserRole, ApiResponse, AuthResponse } from '../types';

// Mock DB Initial Data
const INITIAL_JOBS: Job[] = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'TechFlow',
    location: 'Remote',
    type: 'Full-time',
    salary: '$120k - $160k',
    description: 'We are looking for a senior React engineer to lead our product dashboard initiative.',
    requirements: ['5+ years React', 'TypeScript', 'Tailwind CSS'],
    postedAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Product Designer',
    company: 'Creative Studio',
    location: 'New York, NY',
    type: 'Contract',
    salary: '$80k - $110k',
    description: 'Join our design team to create beautiful user experiences for mobile apps.',
    requirements: ['Figma expert', '3+ years UX/UI', 'Portfolio'],
    postedAt: new Date().toISOString()
  }
];

const STORAGE_KEYS = {
  USERS: 'jq_users',
  JOBS: 'jq_jobs',
  APPLICATIONS: 'jq_applications',
  TOKEN: 'jq_token',
  CURRENT_USER: 'jq_current_user'
};

// Helper: Simulate Network Latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper: Simple Token Simulation
const generateToken = (user: User) => btoa(JSON.stringify({ id: user.id, role: user.role, timestamp: Date.now() }));

export const api = {
  // --- AUTHENTICATION ---
  register: async (data: any): Promise<ApiResponse<AuthResponse>> => {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    
    if (users.find(u => u.email === data.email)) {
      return { success: false, message: 'Email already registered', status: 400 };
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: data.name,
      email: data.email,
      role: data.role || UserRole.MEMBER,
      password: data.password // In real app, this would be hashed with bcrypt
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const { password, ...userWithoutPassword } = newUser;
    const token = generateToken(newUser);
    
    return { 
      success: true, 
      message: 'Registration successful', 
      data: { user: userWithoutPassword, token }, 
      status: 201 
    };
  },

  login: async (data: any): Promise<ApiResponse<AuthResponse>> => {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    
    // Default admin check
    if (data.email === 'admin@example.com' && data.password === 'admin123') {
       const admin: User = { id: 'admin-1', name: 'System Admin', email: 'admin@example.com', role: UserRole.ADMIN };
       return { success: true, message: 'Login successful', data: { user: admin, token: generateToken(admin) }, status: 200 };
    }

    const user = users.find(u => u.email === data.email && u.password === data.password);
    
    if (!user) {
      return { success: false, message: 'Invalid credentials', status: 401 };
    }

    const { password, ...userWithoutPassword } = user;
    const token = generateToken(user);

    return { 
      success: true, 
      message: 'Login successful', 
      data: { user: userWithoutPassword, token }, 
      status: 200 
    };
  },

  // --- JOBS ---
  getJobs: async (): Promise<ApiResponse<Job[]>> => {
    await delay(300);
    let jobs = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || 'null');
    if (!jobs) {
      jobs = INITIAL_JOBS;
      localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    }
    return { success: true, message: 'Jobs fetched', data: jobs, status: 200 };
  },

  getJobById: async (id: string, token: string): Promise<ApiResponse<Job>> => {
    await delay(300);
    if (!token) return { success: false, message: 'Unauthorized', status: 401 };
    
    const jobs: Job[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const job = jobs.find(j => j.id === id);
    
    return job 
      ? { success: true, message: 'Job found', data: job, status: 200 }
      : { success: false, message: 'Job not found', status: 404 };
  },

  createJob: async (jobData: Partial<Job>, token: string): Promise<ApiResponse<Job>> => {
    await delay(500);
    // Role check simulation
    const decoded = JSON.parse(atob(token));
    if (decoded.role !== UserRole.ADMIN) return { success: false, message: 'Forbidden', status: 403 };

    const jobs: Job[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const newJob: Job = {
      id: Math.random().toString(36).substr(2, 9),
      title: jobData.title!,
      company: jobData.company!,
      location: jobData.location!,
      type: jobData.type!,
      salary: jobData.salary!,
      description: jobData.description!,
      requirements: jobData.requirements || [],
      postedAt: new Date().toISOString()
    };

    jobs.push(newJob);
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    return { success: true, message: 'Job created', data: newJob, status: 201 };
  },

  updateJob: async (id: string, jobData: Partial<Job>, token: string): Promise<ApiResponse<Job>> => {
    await delay(500);
    const decoded = JSON.parse(atob(token));
    if (decoded.role !== UserRole.ADMIN) return { success: false, message: 'Forbidden', status: 403 };

    const jobs: Job[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const index = jobs.findIndex(j => j.id === id);
    if (index === -1) return { success: false, message: 'Not found', status: 404 };

    jobs[index] = { ...jobs[index], ...jobData };
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    return { success: true, message: 'Job updated', data: jobs[index], status: 200 };
  },

  deleteJob: async (id: string, token: string): Promise<ApiResponse<null>> => {
    await delay(500);
    const decoded = JSON.parse(atob(token));
    if (decoded.role !== UserRole.ADMIN) return { success: false, message: 'Forbidden', status: 403 };

    const jobs: Job[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const filtered = jobs.filter(j => j.id !== id);
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(filtered));
    return { success: true, message: 'Job deleted', status: 200 };
  },

  // --- APPLICATIONS ---
  applyToJob: async (data: any, token: string): Promise<ApiResponse<Application>> => {
    await delay(500);
    const decoded = JSON.parse(atob(token));
    if (decoded.role === UserRole.ADMIN) return { success: false, message: 'Admins cannot apply for jobs', status: 400 };

    const apps: Application[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      appliedAt: new Date().toISOString(),
      status: 'Pending'
    };

    apps.push(newApp);
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));
    return { success: true, message: 'Application submitted', data: newApp, status: 201 };
  },

  getApplications: async (token: string): Promise<ApiResponse<Application[]>> => {
    await delay(300);
    const decoded = JSON.parse(atob(token));
    const apps: Application[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    
    if (decoded.role === UserRole.ADMIN) {
      return { success: true, message: 'All applications', data: apps, status: 200 };
    }
    
    const userApps = apps.filter(a => a.userId === decoded.id);
    return { success: true, message: 'User applications', data: userApps, status: 200 };
  },

  // --- ADMIN USER MANAGEMENT ---
  getUsers: async (token: string): Promise<ApiResponse<User[]>> => {
    await delay(300);
    const decoded = JSON.parse(atob(token));
    if (decoded.role !== UserRole.ADMIN) return { success: false, message: 'Forbidden', status: 403 };

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const safeUsers = users.map(({ password, ...rest }) => rest);
    return { success: true, message: 'Users fetched', data: safeUsers, status: 200 };
  },

  deleteUser: async (id: string, token: string): Promise<ApiResponse<null>> => {
    await delay(500);
    const decoded = JSON.parse(atob(token));
    if (decoded.role !== UserRole.ADMIN) return { success: false, message: 'Forbidden', status: 403 };

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const filtered = users.filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filtered));
    return { success: true, message: 'User deleted', status: 200 };
  }
};
