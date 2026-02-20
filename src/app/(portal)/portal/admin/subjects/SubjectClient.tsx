"use client";

import { useState } from "react";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";
import { SubjectFormState, createSubject, updateSubject, deleteSubject } from "./actions";
import { useRouter } from "next/navigation";

type Subject = {
    id: string;
    name: string;
    classRoom: {
        id: string;
        name: string;
    };
};

type ClassOption = {
    id: string;
    name: string;
};

export default function SubjectClient({
    subjects,
    classes,
}: {
    subjects: Subject[];
    classes: ClassOption[];
}) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [formState, setFormState] = useState<SubjectFormState>({});
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const router = useRouter();

    const filteredSubjects = subjects.filter(
        (s) =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.classRoom.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    async function handleAddSubmit(formData: FormData) {
        setIsLoading(true);
        const result = await createSubject({}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsAddModalOpen(false);
            setFormState({});
            router.refresh();
        }
    }

    async function handleEditSubmit(formData: FormData) {
        if (!selectedSubject) return;
        setIsLoading(true);
        const result = await updateSubject(selectedSubject.id, {}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsEditModalOpen(false);
            setSelectedSubject(null);
            setFormState({});
            router.refresh();
        }
    }

    async function handleDelete() {
        if (!selectedSubject) return;
        setIsLoading(true);
        setDeleteError(null);
        const result = await deleteSubject(selectedSubject.id);
        setIsLoading(false);

        if (result.error) {
            setDeleteError(result.error);
        } else {
            setIsDeleteModalOpen(false);
            setSelectedSubject(null);
            router.refresh();
        }
    }

    function openEditModal(s: Subject) {
        setSelectedSubject(s);
        setFormState({});
        setIsEditModalOpen(true);
    }

    function openDeleteModal(s: Subject) {
        setSelectedSubject(s);
        setDeleteError(null);
        setIsDeleteModalOpen(true);
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    Subjects
                </h1>
                <button
                    onClick={() => {
                        setFormState({});
                        setIsAddModalOpen(true);
                    }}
                    className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                    <Plus size={18} />
                    Add Subject
                </button>
            </div>

            {/* Search */}
            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search subjects or classes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-primary focus:border-primary text-sm bg-white dark:bg-surface-dark text-gray-900 dark:text-white"
                />
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                                {["Subject Name", "Class", "Actions"].map((h) => (
                                    <th
                                        key={h}
                                        className="text-left px-4 py-3 text-xs font-semibold text-muted-light dark:text-muted-dark uppercase tracking-wider"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {filteredSubjects.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={3}
                                        className="text-center py-10 text-muted-light dark:text-muted-dark"
                                    >
                                        No subjects found.
                                    </td>
                                </tr>
                            ) : (
                                filteredSubjects.map((s) => (
                                    <tr
                                        key={s.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            {s.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                                                {s.classRoom.name}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(s)}
                                                    className="p-1 text-gray-500 hover:text-primary transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(s)}
                                                    className="p-1 text-gray-500 hover:text-red-500 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add New Subject</h3>
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form action={handleAddSubmit} className="p-6 space-y-4">
                            {formState.error && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                                    {formState.error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Subject Name
                                </label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    placeholder="e.g. Mathematics"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                />
                                {formState.errors?.name && (
                                    <p className="text-xs text-red-500 mt-1">{formState.errors.name[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Class
                                </label>
                                <select
                                    name="classId"
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                >
                                    <option value="">Select Class</option>
                                    {classes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                {formState.errors?.classId && (
                                    <p className="text-xs text-red-500 mt-1">{formState.errors.classId[0]}</p>
                                )}
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-light rounded-lg shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? "Saving..." : "Add Subject"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedSubject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Subject</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form action={handleEditSubmit} className="p-6 space-y-4">
                            {formState.error && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                                    {formState.error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Subject Name
                                </label>
                                <input
                                    name="name"
                                    type="text"
                                    defaultValue={selectedSubject.name}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Class
                                </label>
                                <select
                                    name="classId"
                                    defaultValue={selectedSubject.classRoom.id}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                >
                                    <option value="">Select Class</option>
                                    {classes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-light rounded-lg shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && selectedSubject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirm Delete</h3>
                        {deleteError && (
                            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                                {deleteError}
                            </div>
                        )}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong>{selectedSubject.name}</strong> from <strong>{selectedSubject.classRoom.name}</strong>? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors disabled:opacity-50"
                            >
                                {isLoading ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
