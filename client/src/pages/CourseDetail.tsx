import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface CourseDetailProps {
  courseId: string;
}

export default function CourseDetail({ courseId }: CourseDetailProps) {
  const decodedCourseId = decodeURIComponent(courseId);
  const [studentFilter, setStudentFilter] = useState("");

  const ruleQuery = trpc.grades.getCourseRule.useQuery({ courseId: decodedCourseId });
  const diffsQuery = trpc.grades.getGradeDiffs.useQuery({ courseId: decodedCourseId });

  const rule = ruleQuery.data;
  const diffs = diffsQuery.data || [];

  const mismatchCount = diffs.filter((d) => d.status === "mismatch").length;
  const missingCount = diffs.filter((d) => d.status === "missing_original").length;
  const matchCount = diffs.filter((d) => d.status === "match").length;
  const total = diffs.length || 1;

  const filteredDiffs = studentFilter
    ? diffs.filter((d) => d.student_id.includes(studentFilter))
    : diffs;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "match":
        return (
          <Badge className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Match
          </Badge>
        );
      case "mismatch":
        return (
          <Badge className="bg-amber-500/20 text-amber-300 hover:bg-amber-500/30">
            <AlertCircle className="w-3 h-3 mr-1" />
            Mismatch
          </Badge>
        );
      default:
        return (
          <Badge className="bg-slate-500/20 text-slate-300 hover:bg-slate-500/30">
            <HelpCircle className="w-3 h-3 mr-1" />
            Missing
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6 text-slate-400 hover:text-slate-200">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
        </Link>

        {ruleQuery.isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Loading course data...</p>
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
              <p className="text-slate-400">Course ID: <code className="text-indigo-300">{decodedCourseId}</code></p>
            </div>

            <div className="grid gap-4 md:grid-cols-4 mb-8">
              <Card className="border-slate-800 bg-slate-900/70">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-300">Pass Threshold</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-emerald-300">{rule.passThreshold}</p>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/70">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-300">Total Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-slate-200">{total}</p>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/70">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-300">Mismatch Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-amber-300">
                    {((mismatchCount / total) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{mismatchCount} mismatches</p>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/70">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-300">Missing Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-slate-300">{missingCount}</p>
                  <p className="text-xs text-slate-400 mt-1">students</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-slate-800 bg-slate-900/70 mb-8">
              <CardHeader>
                <CardTitle>Grade Components</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-2">
                  {rule.components.map((comp) => (
                    <div key={comp.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <p className="font-medium text-slate-100">{comp.name}</p>
                      <p className="text-sm text-slate-400">
                        Weight: {Math.round(comp.weight * 100)}%
                      </p>
                      {comp.drop_lowest && (
                        <p className="text-xs text-slate-500">Drop lowest: {comp.drop_lowest}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/70">
              <CardHeader>
                <CardTitle>Student Grade Comparison</CardTitle>
                <CardDescription>
                  Recomputed grades vs. teacher-entered grades
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Filter by student ID..."
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                    className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <tr>
                        <th className="py-2 px-3">Student ID</th>
                        <th className="py-2 px-3">Recomputed</th>
                        <th className="py-2 px-3">Teacher Grade</th>
                        <th className="py-2 px-3">Letter</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {diffsQuery.isLoading ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400">
                            Loading grade data...
                          </td>
                        </tr>
                      ) : filteredDiffs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400">
                            {studentFilter ? "No students match the filter" : "No grade data yet"}
                          </td>
                        </tr>
                      ) : (
                        filteredDiffs.map((diff) => (
                          <tr
                            key={diff.student_id}
                            className="border-b border-slate-900 last:border-none hover:bg-slate-800/30"
                          >
                            <td className="py-2 px-3 font-mono text-xs text-slate-300">
                              {diff.student_id}
                            </td>
                            <td className="py-2 px-3">
                              <span className="font-medium text-slate-50">
                                {diff.recomputed.numeric}
                              </span>
                            </td>
                            <td className="py-2 px-3">
                              {diff.original?.final_numeric !== undefined ? (
                                <span className="text-slate-200">{diff.original.final_numeric}</span>
                              ) : (
                                <span className="text-slate-500">—</span>
                              )}
                            </td>
                            <td className="py-2 px-3">
                              <span className="font-semibold text-indigo-300">
                                {diff.recomputed.letter}
                              </span>
                            </td>
                            <td className="py-2 px-3">{getStatusBadge(diff.status)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}
