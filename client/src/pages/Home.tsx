import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Teacher home page: Course selection
 */
export default function Home() {
  const [courseId, setCourseId] = useState("");

  const courseUrl = courseId.trim()
    ? `/courses/${encodeURIComponent(courseId.trim())}`
    : "#";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Novara Grade Ledger
          </h1>
          <p className="text-slate-300 text-lg">
            Teacher Console - Check grade rules and mismatches
          </p>
        </header>

        <Card className="border-slate-800 bg-slate-900/70 shadow-xl">
          <CardHeader>
            <CardTitle>Select a Course</CardTitle>
            <CardDescription>
              Enter your course ID to view grade rules and student grade comparisons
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
              <Link href={courseUrl}>
                <Button
                  disabled={!courseId.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-500"
                >
                  Open Course
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
