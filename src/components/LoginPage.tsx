import { useState } from 'react';
import { User } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Code2, Shield } from 'lucide-react';

type LoginPageProps = {
  onLogin: (user: User) => void;
};

export function LoginPage({ onLogin }: LoginPageProps) {
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (adminId === 'apple' && adminPassword === 'paradise') {
      onLogin({
        id: 'admin-1',
        username: 'Admin',
        email: 'admin@pycode.com',
        role: 'admin',
      });
    } else {
      setError('Invalid admin credentials');
    }
  };

  const handleUserStart = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userName || !userEmail) {
      setError('Please enter your name and email');
      return;
    }

    onLogin({
      id: `user-${Date.now()}`,
      username: userName,
      email: userEmail,
      role: 'user',
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-purple-500/20 rounded-full">
              <Code2 className="w-12 h-12 text-purple-400" />
            </div>
          </div>
          <CardTitle className="text-white">PyCode Learning Platform</CardTitle>
          <CardDescription className="text-slate-400">
            Master Python programming with interactive challenges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="user" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-800/50">
              <TabsTrigger value="user" className="data-[state=active]:bg-purple-600">
                Start Playing
              </TabsTrigger>
              <TabsTrigger value="admin" className="data-[state=active]:bg-purple-600">
                <Shield className="mr-2 h-4 w-4" />
                Admin
              </TabsTrigger>
            </TabsList>

            <TabsContent value="user">
              <form onSubmit={handleUserStart} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="user-name" className="text-slate-200">Your Name</Label>
                  <Input
                    id="user-name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-email" className="text-slate-200">Your Email</Label>
                  <Input
                    id="user-email"
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
                  Start Challenges
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-id" className="text-slate-200">Admin ID</Label>
                  <Input
                    id="admin-id"
                    type="text"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="Enter admin ID"
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password" className="text-slate-200">Password</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter password"
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
                  Admin Login
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
