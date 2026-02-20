"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { createTimetableEntry, deleteTimetableEntry } from "./actions";
import { Trash2, Plus, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

type TimetableEntry = {
    id: string;
    dayOfWeek: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
    startTime: string;
    endTime: string;
    subject: {
        id: string;
        name: string;
    };
};

type ClassWithSubjects = {
    id: string;
    name: string;
    subjects: { id: string; name: string }[];
    timetable: TimetableEntry[];
};

export default function TimetableAdminClient({ classes }: { classes: ClassWithSubjects[] }) {
    const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const selectedClass = classes.find((c) => c.id === selectedClassId);
    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

    async function handleAddEntry(formData: FormData) {
        setLoading(true);
        setError(null);

        if (!selectedClassId) {
            setError("Please select a class first.");
            setLoading(false);
            return;
        }

        formData.append("classId", selectedClassId);

        const result = await createTimetableEntry(null, formData);

        if (result?.error) {
            setError(result.error as string);
            // If we had granular field errors, we could handle them too, but for now global error is fine or we can parse result.errors
            if (result.errors) {
                // For now just show generic error if specific field errors exist
                setError("Please check the form for errors.");
            }
        } else if (result?.success) {
            // Reset form
            const form = document.querySelector('form') as HTMLFormElement;
            if (form) form.reset();
        }

        setLoading(false);
    }

    async function handleDelete(id: string) {
        if (confirm("Delete this entry?")) {
            await deleteTimetableEntry(id);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <h1 className="text-2xl font-bold">Timetable Management</h1>
                <div className="w-full md:w-64">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Class</label>
                    <Select
                        value={selectedClassId}
                        onChange={(e) => setSelectedClassId(e.target.value)}
                    >
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Add Entry Form */}
                <Card className="lg:col-span-1 h-fit">
                    <CardHeader>
                        <CardTitle>Add Entry</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form action={handleAddEntry} className="space-y-4">
                            <div>
                                <Label htmlFor="dayOfWeek">Day</Label>
                                <Select id="dayOfWeek" name="dayOfWeek" required>
                                    {days.map(day => <option key={day} value={day}>{day}</option>)}
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="subjectId">Subject</Label>
                                <Select id="subjectId" name="subjectId" required>
                                    {selectedClass?.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <Label htmlFor="startTime">Start</Label>
                                    <Input type="time" name="startTime" id="startTime" required />
                                </div>
                                <div>
                                    <Label htmlFor="endTime">End</Label>
                                    <Input type="time" name="endTime" id="endTime" required />
                                </div>
                            </div>
                            <Button type="submit" disabled={loading} className="w-full">
                                <Plus className="h-4 w-4 mr-2" /> Add to Timetable
                            </Button>
                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                                    {error}
                                </div>
                            )}
                        </form>
                    </CardContent>
                </Card>

                {/* Timetable Display */}
                <div className="lg:col-span-2 space-y-4">
                    {days.map(day => {
                        const entries = selectedClass?.timetable
                            .filter(t => t.dayOfWeek === day)
                            .sort((a, b) => a.startTime.localeCompare(b.startTime));

                        return (
                            <Card key={day}>
                                <CardHeader className="py-3 bg-gray-50 dark:bg-gray-800/50">
                                    <CardTitle className="text-sm uppercase tracking-wider text-gray-500">{day}</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    {entries && entries.length > 0 ? (
                                        <div className="space-y-2">
                                            {entries.map(entry => (
                                                <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <Badge variant="outline" className="font-mono">
                                                            {entry.startTime} - {entry.endTime}
                                                        </Badge>
                                                        <span className="font-semibold">{entry.subject.name}</span>
                                                    </div>
                                                    <Button variant="ghost" size="sm" onClick={() => handleDelete(entry.id)}>
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-gray-400 italic">No classes scheduled.</div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
