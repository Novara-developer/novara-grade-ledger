import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Student home page: Course and student ID input
 */
export default function StudentHome() {
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");

  const isValid = courseId.trim() && studentId.trim();
  const studentUrl = isValid
    ? `/student/${encodeURIComponent(courseId.trim())}/${encodeURIComponent(studentId.trim())}`
    : "#";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Grade Tracker
          </h1>
          <p className="text-slate-300 text-lg">
            Check your current score and risk of failing
          </p>
        </header>

        <Card className="border-slate-800 bg-slate-900/70 shadow-xl">
          <CardHeader>
            <CardTitle>Check Your Grade</CardTitle>
            <CardDescription>
              Enter your course ID and student ID to see your current score and pass status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">
                  Course ID
                </label>
                <Input
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  placeholder="e.g. tron-101"
                  className="border-slate-700 bg-slate-950 text-slate-50 placeholder:text-slate-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">
                  Student ID
                </label>
                <Input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="your student id"
                  className="border-slate-700 bg-slate-950 text-slate-50 placeholder:text-slate-500"
                />
              </div>
              <Link href={studentUrl}>
                <Button
                  disabled={!isValid}
                  className="w-full bg-indigo-600 hover:bg-indigo-500"
                >
                  Show My Status
                </Button>
              </Link>
              <div className="mt-3 text-center">
                <Link href="/student/diff">
                  <Button variant="ghost" className="w-full">
                    Manual Lookup (Advanced)
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
