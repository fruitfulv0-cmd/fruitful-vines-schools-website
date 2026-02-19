"use client";

import { useState, useRef, useEffect } from "react";
import { Save, AlertCircle, CheckCircle } from "lucide-react";
import { saveResults, ResultFormState } from "./actions"; // Import actions from local file
import { useParams } from "next/navigation"; // Use next/navigation for client side routing if needed, though form actions handle much.

type Student = {
    id: string;
    admissionNumber: string;
    firstName: string;
    lastName: string;
    result?: {
        score: number;
    } | null;
};

type Term = {
    id: string;
    name: string;
    session: {
        id: string;
        name: string;
    };
};

export default function ResultsEntryClient({
    students,
    classId,
    subjectId,
    currentTerm,
    allTerms,
}: {
    students: Student[];
    classId: string;
    subjectId: string;
    currentTerm: Term | null;
    allTerms: Term[]; // To allow selecting diff terms if needed
}) {
    const [formState, setFormState] = useState<ResultFormState>({});
    const [ispending, setIsPending] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);

    // Handle flash message timer
    useEffect(() => {
        if (formState.message || formState.error) {
            const timer = setTimeout(() => {
                setFormState({});
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [formState]);


    async function handleSubmit(formData: FormData) {
        setIsPending(true);
        const result = await saveResults(formState, formData);
        setIsPending(false);
        setFormState(result);
    }

    if (!currentTerm) {
        return (
            <div className="p-8 text-center border border-dashed border-yellow-300 bg-yellow-50 rounded-xl">
                <AlertCircle className="mx-auto h-10 w-10 text-yellow-500 mb-2" />
                <h3 className="text-lg font-medium text-yellow-800">No Active Term Found</h3>
                <p className="text-yellow-600">Please contact administrator to set up an academic session and term.</p>
            </div>
        )
    }

    return (
        <form action={handleSubmit} ref={formRef} className="space-y-6">
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="subjectId" value={subjectId} />
            <input type="hidden" name="termId" value={currentTerm.id} />
            <input type="hidden" name="sessionId" value={currentTerm.session.id} />

            {/* Floating Status Bar / Feedback */}
            {(formState.message || formState.error) && (
                <div className={`fixed bottom-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center gap-3 animate-in slide-in-from-bottom-5 ${formState.error ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-green-100 text-green-800 border border-green-200'}`}>
                    {formState.error ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <p className="font-medium">{formState.message || formState.error}</p>
                </div>
            )}

            {/* Header with Term Info */}
            <div className="flex flex-col sm:flex-row justify-between items-end gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Session</span>
                    <div className="font-bold text-gray-900 dark:text-white">{currentTerm.session.name}</div>
                </div>
                <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Term</span>
                    <div className="font-bold text-gray-900 dark:text-white">{currentTerm.name}</div>
                </div>
                {/* Could add a Term selector here later */}
            </div>

            <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold text-gray-900 dark:text-white">Student Info</th>
                                <th className="text-left px-6 py-4 font-semibold text-gray-900 dark:text-white w-48">Score (0-100)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {students.map((student) => (
                                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900 dark:text-white">{student.lastName} {student.firstName}</div>
                                        <div className="text-xs text-gray-500 font-mono">{student.admissionNumber}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <input
                                            type="number"
                                            name={`student_${student.id}`}
                                            defaultValue={student.result?.score ?? ""}
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary disabled:opacity-50"
                                            placeholder="-"
                                            disabled={ispending}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="flex justify-end sticky bottom-6 z-20">
                <button
                    type="submit"
                    disabled={ispending}
                    className="flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary-light text-white rounded-xl shadow-lg shadow-primary/30 font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95"
                >
                    {ispending ? (
                        <>Saving...</>
                    ) : (
                        <>
                            <Save size={20} />
                            Save Results
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
