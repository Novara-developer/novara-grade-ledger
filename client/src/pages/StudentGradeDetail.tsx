import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, AlertTriangle, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface StudentGradeDetailProps {
  courseId: string;
  studentId: string;
}

export default function StudentGradeDetail({ courseId, studentId }: StudentGradeDetailProps) {
  const decodedCourseId = decodeURIComponent(courseId);
  const decodedStudentId = decodeURIComponent(studentId);

  const ruleQuery = trpc.grades.getCourseRule.useQuery({ courseId: decodedCourseId });
  const diffsQuery = trpc.grades.getGradeDiffs.useQuery({ courseId: decodedCourseId });

  const rule = ruleQuery.data;
  const diffs = diffsQuery.data || [];
  const studentDiff = diffs.find((d) => d.student_id === decodedStudentId);

  const getStatusMessage = () => {
    if (!studentDiff) {
      return "No grade data yet for this student. Your attendance or scores might not have been entered.";
    }

    if (!studentDiff.recomputed.pass_flag) {
      return "You are currently below the pass line. Please work on improving your scores.";
    }

    if (studentDiff.status === "mismatch") {
      return "Your recomputed score shows you are passing, but there is a difference with the teacher's recorded grade.";
    }

    return "You are currently above the pass line. Keep up the good work!";
  };

  const getStatusColor = () => {
    if (!studentDiff) return "bg-slate-500/20 text-slate-300";
    if (!studentDiff.recomputed.pass_flag) return "bg-red-500/20 text-red-300";
    if (studentDiff.status === "mismatch") return "bg-amber-500/20 text-amber-300";
    return "bg-emerald-500/20 text-emerald-300";
  };

  const getStatusIcon = () => {
    if (!studentDiff) return null;
    if (!studentDiff.recomputed.pass_flag) return <AlertTriangle className="w-4 h-4" />;
    return <CheckCircle2 className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/student">
          <Button variant="ghost" className="mb-6 text-slate-400 hover:text-slate-200">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Student Home
          </Button>
        </Link>

        {ruleQuery.isLoading || diffsQuery.isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Loading grade data...</p>
          </div>
        ) : ruleQuery.error ? (
          <Card className="border-red-800 bg-red-950/50">
            <CardContent className="pt-6">
              <p className="text-red-200">Error loading course: {ruleQuery.error.message}</p>
            </CardContent>
          </Card>
        ) : rule ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">{rule.title}</h1>
              <p className="text-slate-400">
                Course: <code className="text-indigo-300">{decodedCourseId}</code> | Student: <code className="text-indigo-300">{decodedStudentId}</code>
              </p>
            </div>

            <Card className="border-slate-800 bg-slate-900/70 mb-8">
              <CardHeader>
                <CardTitle>Your Current Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {studentDiff ? (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                          Your Recomputed Score
                        </p>
                        <p className="text-3xl font-bold text-slate-50">
                          {studentDiff.recomputed.numeric}
                        </p>
                        <p className="text-sm text-slate-400 mt-1">
                          Letter Grade: <span className="font-semibold text-indigo-300">{studentDiff.recomputed.letter}</span>
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                          Pass Threshold
                        </p>
                        <p className="text-3xl font-bold text-emerald-300">
                          {rule.passThreshold}
                        </p>
                        <p className="text-sm text-slate-400 mt-1">
                          Difference: <span className="font-semibold text-slate-200">
                            {studentDiff.recomputed.numeric - rule.passThreshold > 0 ? "+" : ""}
                            {(studentDiff.recomputed.numeric - rule.passThreshold).toFixed(2)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className={`rounded-lg border border-slate-800 p-4 ${getStatusColor()}`}>
                      <div className="flex items-start gap-3">
                        {getStatusIcon()}
                        <div>
                          <p className="font-medium">{getStatusMessage()}</p>
                          {studentDiff.original?.final_numeric !== undefined && (
                            <p className="text-sm mt-2">
                              Teacher's recorded grade: <span className="font-semibold">{studentDiff.original.final_numeric}</span>
                              {studentDiff.original.final_letter && (
                                <span> ({studentDiff.original.final_letter})</span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-center">
                    <p className="text-slate-400">{getStatusMessage()}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/70">
              <CardHeader>
                <CardTitle>Grade Components</CardTitle>
                <CardDescription>
                  Weights and requirements for each grading component
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {rule.components.map((comp) => (
                    <div key={comp.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-slate-100">{comp.name}</p>
                        <Badge className="bg-indigo-500/20 text-indigo-300">
                          {Math.round(comp.weight * 100)}%
                        </Badge>
                      </div>
                      {comp.drop_lowest && (
                        <p className="text-xs text-slate-500">Drop lowest {comp.drop_lowest} score(s)</p>
                      )}
                      {comp.min_required_ratio && (
                        <p className="text-xs text-slate-500">
                          Minimum required: {Math.round(comp.min_required_ratio * 100)}%
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}
