import { useState, useEffect } from 'react';
import { User, Program, Submission } from '../App';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { LogOut, Code2, Trophy, CheckCircle, Play, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

type UserDashboardProps = {
  user: User;
  onLogout: () => void;
};

export function UserDashboard({ user, onLogout }: UserDashboardProps) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [code, setCode] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);
  const [isMatched, setIsMatched] = useState(false);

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
      const allSubmissions = JSON.parse(stored);
      setSubmissions(allSubmissions.filter((s: Submission) => s.userId === user.id));
    }
  };

  // Function to normalize code for comparison
  const normalizeCode = (code: string): string => {
    return code
      .replace(/\s+/g, ' ') // Replace multiple spaces/newlines with single space
      .replace(/\s*([{}()[\],;:=<>!+\-*/])\s*/g, '$1') // Remove spaces around operators
      .trim()
      .toLowerCase();
  };

  // Function to calculate similarity percentage
  const calculateSimilarity = (userCode: string, solution: string): number => {
    const normalizedUser = normalizeCode(userCode);
    const normalizedSolution = normalizeCode(solution);

    if (normalizedUser === normalizedSolution) {
      return 100;
    }

    // Calculate Levenshtein distance for similarity
    const matrix: number[][] = [];
    const len1 = normalizedUser.length;
    const len2 = normalizedSolution.length;

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        if (normalizedUser[i - 1] === normalizedSolution[j - 1]) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    const distance = matrix[len1][len2];
    const maxLen = Math.max(len1, len2);
    const similarity = ((maxLen - distance) / maxLen) * 100;

    return Math.round(similarity);
  };

  const handleSubmit = () => {
    if (!selectedProgram || !code.trim()) return;

    // Compare user code with solution
    const similarity = calculateSimilarity(code, selectedProgram.solution);
    const matched = similarity >= 90; // Consider it matched if 90% or more similar

    const submission: Submission = {
      id: `sub-${Date.now()}`,
      userId: user.id,
      username: user.username,
      programId: selectedProgram.id,
      programTitle: selectedProgram.title,
      code: code,
      score: similarity,
      matched: matched,
      submittedAt: new Date().toISOString(),
    };

    const allSubmissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    allSubmissions.push(submission);
    localStorage.setItem('submissions', JSON.stringify(allSubmissions));

    setSubmissions([...submissions, submission]);
    setCurrentScore(similarity);
    setIsMatched(matched);
    setShowResult(true);
  };

  const handleCloseResult = () => {
    setShowResult(false);
    setCode('');
    setSelectedProgram(null);
    setCurrentScore(0);
    setIsMatched(false);
  };

  const getSubmissionForProgram = (programId: string) => {
    return submissions.find(s => s.programId === programId);
  };

  const stats = {
    completed: submissions.length,
    correctSolutions: submissions.filter(s => s.matched).length,
    averageScore: submissions.length > 0 
      ? Math.round(submissions.reduce((sum, s) => sum + s.score, 0) / submissions.length)
      : 0,
    totalPrograms: programs.length,
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-white mb-1">Welcome, {user.username}!</h1>
            <p className="text-slate-400">{user.email}</p>
          </div>
          <Button onClick={onLogout} variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
            <LogOut className="mr-2 h-4 w-4" />
            Exit
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Attempted</CardTitle>
              <Code2 className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.completed} / {stats.totalPrograms}</div>
              <Progress 
                value={(stats.completed / Math.max(stats.totalPrograms, 1)) * 100} 
                className="mt-2 bg-slate-800"
              />
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Correct</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.correctSolutions}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Avg Score</CardTitle>
              <Trophy className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">{stats.averageScore}/100</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-slate-200">Success Rate</CardTitle>
              <Trophy className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-white">
                {stats.completed > 0 ? Math.round((stats.correctSolutions / stats.completed) * 100) : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Programs */}
        <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-white">Python Challenges</CardTitle>
            <CardDescription className="text-slate-400">
              Solve programming challenges - your code will be checked against the correct solution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {programs.length === 0 ? (
                <p className="text-slate-400 text-center py-8 col-span-2">No programs available yet. Check back soon!</p>
              ) : (
                programs.map((program) => {
                  const submission = getSubmissionForProgram(program.id);
                  return (
                    <Card key={program.id} className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-white">{program.title}</CardTitle>
                            <CardDescription className="text-slate-400">{program.description}</CardDescription>
                          </div>
                          {submission && (
                            <div className="flex flex-col gap-1 items-end">
                              <Badge className={submission.matched ? 'bg-green-600' : 'bg-red-600'}>
                                {submission.matched ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                                {submission.matched ? 'Correct' : 'Wrong'}
                              </Badge>
                              <Badge className={submission.score >= 70 ? 'bg-green-600' : submission.score >= 40 ? 'bg-yellow-600' : 'bg-red-600'}>
                                {submission.score}/100
                              </Badge>
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-300 mb-4 whitespace-pre-wrap line-clamp-3">{program.problem}</p>
                        <Button 
                          onClick={() => setSelectedProgram(program)}
                          className="w-full bg-purple-600 hover:bg-purple-700"
                        >
                          <Play className="mr-2 h-4 w-4" />
                          {submission ? 'Try Again' : 'Start Challenge'}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* My Submissions */}
        {submissions.length > 0 && (
          <Card className="bg-slate-900/80 border-purple-500/20 backdrop-blur-xl mt-6">
            <CardHeader>
              <CardTitle className="text-white">My Submissions</CardTitle>
              <CardDescription className="text-slate-400">
                Your submission history with results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {submissions.map((submission) => (
                  <div key={submission.id} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div>
                      <h4 className="text-white">{submission.programTitle}</h4>
                      <p className="text-slate-400 text-sm">
                        {new Date(submission.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={submission.matched ? 'bg-green-600' : 'bg-red-600'}>
                        {submission.matched ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                        {submission.matched ? 'Correct' : 'Wrong'}
                      </Badge>
                      <Badge className={submission.score >= 70 ? 'bg-green-600' : submission.score >= 40 ? 'bg-yellow-600' : 'bg-red-600'}>
                        {submission.score}/100
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Code Editor Dialog */}
        <Dialog open={selectedProgram !== null && !showResult} onOpenChange={(open) => !open && setSelectedProgram(null)}>
          <DialogContent className="bg-slate-900 border-purple-500/20 text-white max-w-3xl">
            <DialogHeader>
              <DialogTitle>{selectedProgram?.title}</DialogTitle>
              <DialogDescription className="text-slate-400">
                {selectedProgram?.description}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h4 className="text-slate-200 mb-2">Problem Statement</h4>
                <p className="text-slate-300 whitespace-pre-wrap">{selectedProgram?.problem}</p>
              </div>
              <div className="space-y-2">
                <label className="text-slate-200">Your Python Code</label>
                <Textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="# Write your Python code here..."
                  rows={15}
                  className="bg-slate-800 border-slate-700 text-white font-mono"
                />
              </div>
              <Button 
                onClick={handleSubmit}
                disabled={!code.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                Submit & Check Solution
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Score Result Dialog */}
        <Dialog open={showResult} onOpenChange={handleCloseResult}>
          <DialogContent className="bg-slate-900 border-purple-500/20 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center">Result</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center py-8">
              <div className="relative mb-6">
                <div className={`w-32 h-32 rounded-full ${isMatched ? 'bg-gradient-to-br from-green-600 to-emerald-600' : 'bg-gradient-to-br from-red-600 to-orange-600'} flex items-center justify-center`}>
                  <div className="w-28 h-28 rounded-full bg-slate-900 flex items-center justify-center">
                    <span className="text-white">{currentScore}</span>
                  </div>
                </div>
                {isMatched ? (
                  <CheckCircle className="absolute -top-2 -right-2 w-12 h-12 text-green-400" />
                ) : (
                  <XCircle className="absolute -top-2 -right-2 w-12 h-12 text-red-400" />
                )}
              </div>
              <Badge className={isMatched ? 'bg-green-600 text-lg px-6 py-2' : 'bg-red-600 text-lg px-6 py-2'}>
                {isMatched ? 'Correct Solution!' : 'Incorrect Solution'}
              </Badge>
              <p className="text-slate-400 mt-4 text-center">
                {isMatched ? 'Perfect! Your solution matches the expected answer.' : 
                 currentScore >= 70 ? 'Close! Your solution is similar but not quite right. Check the logic.' :
                 currentScore >= 40 ? 'You\'re on the right track. Review the problem and try again.' :
                 'Your solution doesn\'t match. Read the problem carefully and try again.'}
              </p>
              <div className="w-full mt-6 bg-slate-800 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-300">Similarity Score</span>
                  <span className="text-white">{currentScore}%</span>
                </div>
                <Progress value={currentScore} className="bg-slate-700" />
              </div>
              <Button 
                onClick={handleCloseResult}
                className="w-full mt-6 bg-purple-600 hover:bg-purple-700"
              >
                Continue
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
