"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Modal } from "@/components/ui/Modal";
import { Plus, Trash2, Edit, Scale } from "lucide-react";
import { createGradeScale, deleteGradeScale, updateGradeScale } from "./actions";

type GradeScale = {
    id: string;
    grade: string;
    minScore: any; // Decimal
    maxScore: any; // Decimal
    remark: string;
};

export default function GradingClient({ grades }: { grades: GradeScale[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGrade, setEditingGrade] = useState<GradeScale | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset error when modal closes
    if (!isModalOpen && error) setError(null);

    async function handleSave(formData: FormData) {
        setLoading(true);
        setError(null);
        let result;

        if (editingGrade) {
            result = await updateGradeScale(editingGrade.id, null, formData);
        } else {
            result = await createGradeScale(null, formData);
        }

        if (result?.error) {
            setError(result.error as string);
        } else if (result?.success) {
            setIsModalOpen(false);
            setEditingGrade(null);
            setError(null);
        }

        setLoading(false);
    }

    async function handleDelete(id: string) {
        if (confirm("Are you sure?")) {
            await deleteGradeScale(id);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Grading System Configuration</h1>
                <Button onClick={() => { setEditingGrade(null); setIsModalOpen(true); }}>
                    <Plus className="mr-2 h-4 w-4" /> Add Grade
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Scale className="h-5 w-5 text-primary" />
                        Grade Scale
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Grade</TableHead>
                                <TableHead>Range</TableHead>
                                <TableHead>Remark</TableHead>
                                <TableHead className="w-[100px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {grades.map((grade) => (
                                <TableRow key={grade.id}>
                                    <TableCell className="font-bold">{grade.grade}</TableCell>
                                    <TableCell>{Number(grade.minScore)} - {Number(grade.maxScore)}</TableCell>
                                    <TableCell>{grade.remark}</TableCell>
                                    <TableCell className="flex gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => { setEditingGrade(grade); setIsModalOpen(true); }}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDelete(grade.id)}>
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {grades.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-4 text-gray-500">No grades configured.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingGrade(null); }}
                title={editingGrade ? "Edit Grade" : "Add Grade"}
            >
                <form action={handleSave} className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                            {error}
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="grade">Grade (e.g., A)</Label>
                            <Input id="grade" name="grade" defaultValue={editingGrade?.grade} required />
                        </div>
                        <div>
                            <Label htmlFor="remark">Remark (e.g., Excellent)</Label>
                            <Input id="remark" name="remark" defaultValue={editingGrade?.remark} required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="minScore">Min Score</Label>
                            <Input id="minScore" name="minScore" type="number" min="0" max="100" defaultValue={Number(editingGrade?.minScore || 0)} required />
                        </div>
                        <div>
                            <Label htmlFor="maxScore">Max Score</Label>
                            <Input id="maxScore" name="maxScore" type="number" min="0" max="100" defaultValue={Number(editingGrade?.maxScore || 100)} required />
                        </div>
                    </div>
                    <Button type="submit" disabled={loading} className="w-full">
                        {loading ? "Saving..." : "Save Grade"}
                    </Button>
                </form>
            </Modal>
        </div>
    );
}
