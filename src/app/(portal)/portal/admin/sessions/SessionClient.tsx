"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Plus, Trash2, Calendar } from "lucide-react";
import { createSession, createTerm, deleteSession, deleteTerm, setActiveSession, setActiveTerm } from "./actions";
import { format } from "date-fns";

type SessionWithTerms = {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    terms: {
        id: string;
        name: string;
        startDate: Date;
        endDate: Date;
        isActive: boolean;
    }[];
};

export default function SessionClient({ sessions }: { sessions: SessionWithTerms[] }) {
    const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
    const [isTermModalOpen, setIsTermModalOpen] = useState(false);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset error when toggling modals
    if (!isSessionModalOpen && !isTermModalOpen && error) setError(null);

    // Handlers for Session Actions
    async function handleCreateSession(formData: FormData) {
        setLoading(true);
        setError(null);
        const result = await createSession(null, formData);

        if (result?.error) {
            setError(result.error as string);
        } else if (result?.success) {
            setIsSessionModalOpen(false);
            setError(null);
        }
        setLoading(false);
    }

    async function handleDeleteSession(id: string) {
        if (confirm("Are you sure? This will delete all terms and results associated with this session.")) {
            await deleteSession(id);
        }
    }

    // Handlers for Term Actions
    async function handleCreateTerm(formData: FormData) {
        if (!selectedSessionId) return;
        setLoading(true);
        setError(null);
        formData.append("sessionId", selectedSessionId);

        const result = await createTerm(null, formData);

        if (result?.error) {
            setError(result.error as string);
        } else if (result?.success) {
            setIsTermModalOpen(false);
            setError(null);
        }
        setLoading(false);
    }

    async function handleDeleteTerm(id: string) {
        if (confirm("Are you sure? This will delete all results associated with this term.")) {
            await deleteTerm(id);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Academic Sessions</h1>
                <Button onClick={() => setIsSessionModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> New Session
                </Button>
            </div>

            <div className="grid gap-6">
                {sessions.map((session) => (
                    <Card key={session.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-primary" />
                                {session.name}
                                {session.isActive && (
                                    <Badge variant="success">Active Session</Badge>
                                )}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                {!session.isActive && (
                                    <Button variant="outline" size="sm" onClick={() => setActiveSession(session.id)}>
                                        Set Active
                                    </Button>
                                )}
                                <Button variant="danger" size="sm" onClick={() => handleDeleteSession(session.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm text-gray-500 mb-4">
                                {format(new Date(session.startDate), "MMM d, yyyy")} - {format(new Date(session.endDate), "MMM d, yyyy")}
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-semibold text-sm">Terms</h4>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setSelectedSessionId(session.id);
                                            setIsTermModalOpen(true);
                                        }}
                                    >
                                        <Plus className="h-3 w-3 mr-1" /> Add Term
                                    </Button>
                                </div>

                                {session.terms.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Term Name</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Start Date</TableHead>
                                                <TableHead>End Date</TableHead>
                                                <TableHead className="w-[50px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {session.terms.map((term) => (
                                                <TableRow key={term.id}>
                                                    <TableCell className="font-medium">{term.name}</TableCell>
                                                    <TableCell>
                                                        {term.isActive ? (
                                                            <Badge variant="success">Active</Badge>
                                                        ) : (
                                                            <Button variant="outline" size="sm" onClick={() => setActiveTerm(term.id)}>
                                                                Set Active
                                                            </Button>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>{format(new Date(term.startDate), "MMM d, yyyy")}</TableCell>
                                                    <TableCell>{format(new Date(term.endDate), "MMM d, yyyy")}</TableCell>
                                                    <TableCell>
                                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteTerm(term.id)}>
                                                            <Trash2 className="h-3 w-3 text-red-500" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="text-sm text-gray-500 italic">No terms added yet.</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Create Session Modal */}
            <Modal
                isOpen={isSessionModalOpen}
                onClose={() => setIsSessionModalOpen(false)}
                title="Create Academic Session"
            >
                <form action={handleCreateSession} className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                            {error}
                        </div>
                    )}
                    <div>
                        <Label htmlFor="name">Session Name (e.g., 2023/2024)</Label>
                        <Input id="name" name="name" placeholder="2023/2024" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="startDate">Start Date</Label>
                            <Input id="startDate" name="startDate" type="date" required />
                        </div>
                        <div>
                            <Label htmlFor="endDate">End Date</Label>
                            <Input id="endDate" name="endDate" type="date" required />
                        </div>
                    </div>
                    <Button type="submit" disabled={loading} className="w-full">
                        {loading ? "Creating..." : "Create Session"}
                    </Button>
                </form>
            </Modal>

            {/* Create Term Modal */}
            <Modal
                isOpen={isTermModalOpen}
                onClose={() => setIsTermModalOpen(false)}
                title="Add Term to Session"
            >
                <form action={handleCreateTerm} className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                            {error}
                        </div>
                    )}
                    <div>
                        <Label htmlFor="termName">Term Name</Label>
                        <select
                            id="termName"
                            name="name"
                            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                            required
                        >
                            <option value="First Term">First Term</option>
                            <option value="Second Term">Second Term</option>
                            <option value="Third Term">Third Term</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="termStartDate">Start Date</Label>
                            <Input id="termStartDate" name="startDate" type="date" required />
                        </div>
                        <div>
                            <Label htmlFor="termEndDate">End Date</Label>
                            <Input id="termEndDate" name="endDate" type="date" required />
                        </div>
                    </div>
                    <Button type="submit" disabled={loading} className="w-full">
                        {loading ? "Add Term" : "Add Term"}
                    </Button>
                </form>
            </Modal>
        </div>
    );
}
