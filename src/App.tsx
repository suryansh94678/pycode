import { useState, useEffect } from 'react';
import { ThreeBackground } from './components/ThreeBackground';
import { LoginPage } from './components/LoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { UserDashboard } from './components/UserDashboard';

export type User = {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
};

export type Program = {
  id: string;
  title: string;
  description: string;
  problem: string;
  solution: string;
  testCases: { input: string; expectedOutput: string }[];
  createdAt: string;
};

export type Submission = {
  id: string;
  userId: string;
  username: string;
  programId: string;
  programTitle: string;
  code: string;
  score: number;
  matched: boolean;
  submittedAt: string;
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ThreeBackground />
      
      <div className="relative z-10">
        {!currentUser ? (
          <LoginPage onLogin={handleLogin} />
        ) : currentUser.role === 'admin' ? (
          <AdminDashboard user={currentUser} onLogout={handleLogout} />
        ) : (
          <UserDashboard user={currentUser} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}
