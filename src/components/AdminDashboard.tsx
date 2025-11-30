import { useState, useEffect } from 'react';
import { User, Program, Submission } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LogOut, Plus, Trophy, Code, Users, CheckCircle, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';

type AdminDashboardProps = {
  user: User;
  onLogout: () => void;
};

export function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isAddingProgram, setIsAddingProgram] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  
  const [newProgram, setNewProgram] = useState({
    title: '',
    description: '',
    problem: '',
    solution: '',
  });

  useEffect(() => {
    loadPrograms();
    loadSubmissions();
  }, []);

  const loadPrograms = () => {
    const stored = localStorage.getItem('programs');
    if (stored) {
      setPrograms(JSON.parse(stored));
    }
  };

  const loadSubmissions = () => {
    const stored = localStorage.getItem('submissions');
    if (stored) {
      setSubmissions(JSON.parse(stored));
    }
  };

  const handleAddProgram = () => {
    if (!newProgram.title || !newProgram.problem || !newProgram.solution) return;

    const program: Program = {
      id: `prog-${Date.now()}`,
      title: newProgram.title,
      description: newProgram.description,
      problem: newProgram.problem,
      solution: newProgram.solution,
      testCases: [],
      createdAt: new Date().toISOString(),
    };

    const updated = [...programs, program];
    setPrograms(updated);
    localStorage.setItem('programs', JSON.stringify(updated));

    setNewProgram({ title: '', description: '', problem: '', solution: '' });
    setIsAddingProgram(false);
  };

  const handleDeleteProgram = (id: string) => {
    const updated = programs.filter(p => p.id !== id);
    setPrograms(updated);
    localStorage.setItem('programs', JSON.stringify(updated));
  };

  const stats = {
    totalPrograms: programs.length,
    totalSubmissions: submissions.length,
    totalUsers: new Set(submissions.map(s => s.userId)).size,
    correctSubmissions: submissions.filter(s => s.matched).length,
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-white mb-1">Admin Dashboard</h1>
            <p className="text-slate-400">Welcome back, {user.username}</p>
          </div>
          <Button onClick={onLogout} variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Programs</CardTitle>
              <Code className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.totalPrograms}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Submissions</CardTitle>
              <Trophy className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.totalSubmissions}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Users</CardTitle>
              <Users className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.totalUsers}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Correct</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.correctSubmissions}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="programs" className="w-full">
          <TabsList className="bg-slate-900/80 border border-purple-500/20 backdrop-blur-xl">
            <TabsTrigger value="programs" className="data-[state=active]:bg-purple-600">
              Programs
            </TabsTrigger>
            <TabsTrigger value="submissions" className="data-[state=active]:bg-purple-600">
              Submissions & Scores
            </TabsTrigger>
          </TabsList>

          <TabsContent value="programs" className="mt-6">
            <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-white">Python Programs</CardTitle>
                    <CardDescription className="text-slate-400">
                      Manage programming challenges with solutions
                    </CardDescription>
                  </div>
                  <Dialog open={isAddingProgram} onOpenChange={setIsAddingProgram}>
                    <DialogTrigger asChild>
                      <Button className="bg-purple-600 hover:bg-purple-700">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Program
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-900 border-purple-500/20 text-white max-w-3xl">
                      <DialogHeader>
                        <DialogTitle>Add New Program</DialogTitle>
                        <DialogDescription className="text-slate-400">
                          Create a new Python programming challenge with solution
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                        <div className="space-y-2">
                          <Label htmlFor="title" className="text-slate-200">Title</Label>
                          <Input
                            id="title"
                            value={newProgram.title}
                            onChange={(e) => setNewProgram({ ...newProgram, title: e.target.value })}
                            placeholder="e.g., Fibonacci Sequence"
                            className="bg-slate-800 border-slate-700 text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="description" className="text-slate-200">Description</Label>
                          <Textarea
                            id="description"
                            value={newProgram.description}
                            onChange={(e) => setNewProgram({ ...newProgram, description: e.target.value })}
                            placeholder="Brief description of the challenge"
                            className="bg-slate-800 border-slate-700 text-white"
                            rows={2}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="problem" className="text-slate-200">Problem Statement</Label>
                          <Textarea
                            id="problem"
                            value={newProgram.problem}
                            onChange={(e) => setNewProgram({ ...newProgram, problem: e.target.value })}
                            placeholder="Write the detailed problem statement..."
                            rows={4}
                            className="bg-slate-800 border-slate-700 text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="solution" className="text-slate-200">Solution Code (This will be used to check submissions)</Label>
                          <Textarea
                            id="solution"
                            value={newProgram.solution}
                            onChange={(e) => setNewProgram({ ...newProgram, solution: e.target.value })}
                            placeholder="# Write the correct solution here..."
                            rows={8}
                            className="bg-slate-800 border-slate-700 text-white font-mono"
                          />
                        </div>
                        <Button onClick={handleAddProgram} className="w-full bg-purple-600 hover:bg-purple-700">
                          Create Program
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {programs.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No programs yet. Add your first one!</p>
                  ) : (
                    programs.map((program) => (
                      <Card key={program.id} className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <CardTitle className="text-white">{program.title}</CardTitle>
                              <CardDescription className="text-slate-400">{program.description}</CardDescription>
                            </div>
                            <Button
                              onClick={() => handleDeleteProgram(program.id)}
                              variant="destructive"
                              size="sm"
                            >
                              Delete
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <h4 className="text-slate-300 mb-1">Problem:</h4>
                            <p className="text-slate-400 text-sm whitespace-pre-wrap">{program.problem}</p>
                          </div>
                          <div>
                            <h4 className="text-slate-300 mb-1">Solution:</h4>
                            <pre className="text-slate-400 text-sm bg-slate-900/50 p-3 rounded overflow-x-auto">
                              <code>{program.solution}</code>
                            </pre>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="mt-6">
            <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white">Student Submissions</CardTitle>
                <CardDescription className="text-slate-400">
                  Review submissions and see which ones matched the solution
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submissions.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">No submissions yet</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-slate-700">
                        <TableHead className="text-slate-300">Student</TableHead>
                        <TableHead className="text-slate-300">Program</TableHead>
                        <TableHead className="text-slate-300">Submitted</TableHead>
                        <TableHead className="text-slate-300">Result</TableHead>
                        <TableHead className="text-slate-300">Score</TableHead>
                        <TableHead className="text-slate-300">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {submissions.map((submission) => (
                        <TableRow key={submission.id} className="border-slate-700">
                          <TableCell className="text-slate-200">{submission.username}</TableCell>
                          <TableCell className="text-slate-200">{submission.programTitle}</TableCell>
                          <TableCell className="text-slate-400">
                            {new Date(submission.submittedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {submission.matched ? (
                              <Badge className="bg-green-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Correct
                              </Badge>
                            ) : (
                              <Badge className="bg-red-600">
                                <XCircle className="w-3 h-3 mr-1" />
                                Incorrect
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={submission.score >= 70 ? 'bg-green-600' : submission.score >= 40 ? 'bg-yellow-600' : 'bg-red-600'}>
                              {submission.score}/100
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              onClick={() => setSelectedSubmission(submission)}
                              variant="outline"
                              size="sm"
                              className="border-slate-600 text-slate-300"
                            >
                              View Code
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* View Submission Dialog */}
        <Dialog open={selectedSubmission !== null} onOpenChange={() => setSelectedSubmission(null)}>
          <DialogContent className="bg-slate-900 border-purple-500/20 text-white max-w-3xl">
            <DialogHeader>
              <DialogTitle>Submission by {selectedSubmission?.username}</DialogTitle>
              <DialogDescription className="text-slate-400">
                {selectedSubmission?.programTitle}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Badge className={selectedSubmission?.matched ? 'bg-green-600' : 'bg-red-600'}>
                  {selectedSubmission?.matched ? 'Correct Solution' : 'Incorrect Solution'}
                </Badge>
                <Badge className={selectedSubmission && selectedSubmission.score >= 70 ? 'bg-green-600' : selectedSubmission && selectedSubmission.score >= 40 ? 'bg-yellow-600' : 'bg-red-600'}>
                  Score: {selectedSubmission?.score}/100
                </Badge>
              </div>
              <div>
                <h4 className="text-slate-300 mb-2">Submitted Code:</h4>
                <pre className="text-slate-300 text-sm bg-slate-800 p-4 rounded overflow-x-auto max-h-96">
                  <code>{selectedSubmission?.code}</code>
                </pre>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
