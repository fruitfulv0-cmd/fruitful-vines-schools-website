"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { markAttendance, uploadAttendanceCsv } from "./actions";
import { format } from "date-fns";
import { Check, X, Clock, HelpCircle, Upload, FileDown, AlertCircle } from "lucide-react";
import Link from "next/link";

type StudentWithAttendance = {
    id: string;
    fullName: string;
    admissionNumber: string;
    attendanceRecords?: Array<{
        subjectId?: string | null;
        status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
    }>;
};

type ClassWithStudents = {
    id: string;
    name: string;
    subjects: { id: string; name: string }[];
    students: StudentWithAttendance[];
};

export default function TeacherAttendanceClient({ classes }: { classes: ClassWithStudents[] }) {
    const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || "");
    const [selectedSubjectId, setSelectedSubjectId] = useState<string>(classes[0]?.subjects?.[0]?.id || "");
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
    const [mode, setMode] = useState<"MANUAL" | "CSV">("MANUAL");
    const [uploading, setUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState<{ message?: string; error?: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const selectedClass = classes.find((c) => c.id === selectedClassId);
    const selectedSubject = selectedClass?.subjects.find((s) => s.id === selectedSubjectId);

    useEffect(() => {
        if (selectedClass && !selectedClass.subjects.find((s) => s.id === selectedSubjectId)) {
            setSelectedSubjectId(selectedClass.subjects[0]?.id || "");
        }
    }, [selectedClass, selectedSubjectId]);

    async function handleMark(studentId: string, status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED") {
        setLoadingMap((prev) => ({ ...prev, [studentId]: true }));
        const formData = new FormData();
        formData.append("studentId", studentId);
        formData.append("classId", selectedClassId);
        if (selectedSubjectId) formData.append("subjectId", selectedSubjectId);
        formData.append("date", date);
        formData.append("status", status);

        await markAttendance(null, formData);
        setLoadingMap((prev) => ({ ...prev, [studentId]: false }));
    }

    async function handleCsvUpload(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setUploading(true);
        setUploadResult(null);

        const formData = new FormData(e.currentTarget);
        const res = await uploadAttendanceCsv(selectedClassId, selectedSubjectId || undefined, formData);

        setUploadResult(res as any);
        setUploading(false);
        if (res.count && fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white dark:bg-surface-dark p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Class</label>
                        <Select
                            value={selectedClassId}
                            onChange={(e) => {
                                const nextClassId = e.target.value;
                                setSelectedClassId(nextClassId);
                                const nextClass = classes.find((c) => c.id === nextClassId);
                                setSelectedSubjectId(nextClass?.subjects?.[0]?.id || "");
                            }}
                            className="w-48"
                        >
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                        <Select
                            value={selectedSubjectId}
                            onChange={(e) => setSelectedSubjectId(e.target.value)}
                            className="w-48"
                        >
                            {selectedClass?.subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                    {subject.name}
                                </option>
                            ))}
                        </Select>
                    </div>
                    {mode === "MANUAL" && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-48"
                            />
                        </div>
                    )}
                </div>

                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    <button
                        onClick={() => setMode("MANUAL")}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${mode === "MANUAL"
                            ? "bg-white dark:bg-surface-dark text-primary shadow-sm"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                            }`}
                    >
                        Manual Entry
                    </button>
                    <button
                        onClick={() => setMode("CSV")}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${mode === "CSV"
                            ? "bg-white dark:bg-surface-dark text-primary shadow-sm"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                            }`}
                    >
                        Upload CSV
                    </button>
                </div>
            </div>

            {mode === "MANUAL" ? (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Attendance List - {selectedClass?.name}
                            {selectedSubject ? ` (${selectedSubject.name})` : ""}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead>Admission No.</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {selectedClass?.students.map((student) => (
                                    <TableRow key={student.id}>
                                        {(() => {
                                            const attendance = student.attendanceRecords?.find(
                                                (row) => (row.subjectId ?? "") === (selectedSubjectId ?? "")
                                            );
                                            return (
                                                <>
                                        <TableCell className="font-medium">{student.fullName}</TableCell>
                                        <TableCell>{student.admissionNumber}</TableCell>
                                        <TableCell>
                                            {attendance ? (
                                                <Badge variant={
                                                    attendance.status === "PRESENT" ? "success" :
                                                        attendance.status === "ABSENT" ? "destructive" :
                                                            "warning"
                                                }>
                                                    {attendance.status}
                                                </Badge>
                                            ) : (
                                                <span className="text-gray-400 text-sm">Not Marked</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-1">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-green-600 hover:bg-green-50"
                                                    onClick={() => handleMark(student.id, "PRESENT")}
                                                    disabled={loadingMap[student.id]}
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-red-600 hover:bg-red-50"
                                                    onClick={() => handleMark(student.id, "ABSENT")}
                                                    disabled={loadingMap[student.id]}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-yellow-600 hover:bg-yellow-50"
                                                    onClick={() => handleMark(student.id, "LATE")}
                                                    disabled={loadingMap[student.id]}
                                                >
                                                    <Clock className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                                </>
                                            );
                                        })()}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Attendance CSV</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex items-start gap-3 text-blue-800 dark:text-blue-300 text-sm">
                            <AlertCircle className="shrink-0 mt-0.5" size={18} />
                            <div>
                                <p className="font-semibold mb-1">Instructions:</p>
                                <ul className="list-disc list-inside space-y-1 opacity-90">
                                    <li>Download the template for your class.</li>
                                    <li>Template applies to selected subject: <b>{selectedSubject?.name || "N/A"}</b>.</li>
                                    <li>Mark status as <b>PRESENT, ABSENT, LATE, or EXCUSED</b>.</li>
                                    <li>Ensure date format is <b>YYYY-MM-DD</b>.</li>
                                    <li>Do not change Admission Numbers.</li>
                                </ul>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center space-y-3">
                                <div className="mx-auto w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-500">
                                    <FileDown size={24} />
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">Step 1: Get Template</h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Includes all students in {selectedClass?.name}
                                    </p>
                                </div>
                                <a
                                    href={`/api/attendance/template?classId=${selectedClassId}${selectedSubjectId ? `&subjectId=${selectedSubjectId}` : ""}`}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <FileDown size={16} />
                                    Download Template
                                </a>
                            </div>

                            <form onSubmit={handleCsvUpload} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center space-y-3">
                                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                    <Upload size={24} />
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">Step 2: Upload CSV</h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Upload your filled attendance sheet
                                    </p>
                                </div>
                                <div className="space-y-3">
                                    <input
                                        type="file"
                                        name="csv"
                                        ref={fileInputRef}
                                        accept=".csv"
                                        required
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-light"
                                    />
                                    <Button disabled={uploading} className="w-full">
                                        {uploading ? "Processing..." : "Upload Attendance"}
                                    </Button>
                                </div>
                            </form>
                        </div>

                        {uploadResult && (
                            <div className={`p-4 rounded-lg flex items-center gap-3 ${uploadResult.error
                                ? "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300"
                                : "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                                }`}>
                                {uploadResult.error ? <X size={18} /> : <Check size={18} />}
                                <p className="font-medium">
                                    {uploadResult.error || uploadResult.message}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
