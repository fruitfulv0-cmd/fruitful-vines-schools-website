"use client";

import { useState } from "react";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";
import { ClassFormState, createClass, updateClass, deleteClass } from "./actions";
import { useRouter } from "next/navigation";

type Classroom = {
    id: string;
    name: string;
    level: string;
    _count?: {
        students: number;
    };
};

export default function ClassClient({ classes }: { classes: Classroom[] }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedClass, setSelectedClass] = useState<Classroom | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [formState, setFormState] = useState<ClassFormState>({});
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const router = useRouter();

    const filteredClasses = classes.filter(
        (c) =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.level.toLowerCase().includes(searchTerm.toLowerCase())
    );

    async function handleAddSubmit(formData: FormData) {
        setIsLoading(true);
        const result = await createClass({}, formData);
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
        if (!selectedClass) return;
        setIsLoading(true);
        const result = await updateClass(selectedClass.id, {}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsEditModalOpen(false);
            setSelectedClass(null);
            setFormState({});
            router.refresh();
        }
    }

    async function handleDelete() {
        if (!selectedClass) return;
        setIsLoading(true);
        setDeleteError(null);
        const result = await deleteClass(selectedClass.id);
        setIsLoading(false);

        if (result.error) {
            setDeleteError(result.error);
        } else {
            setIsDeleteModalOpen(false);
            setSelectedClass(null);
            router.refresh();
        }
    }

    function openEditModal(c: Classroom) {
        setSelectedClass(c);
        setFormState({});
        setIsEditModalOpen(true);
    }

    function openDeleteModal(c: Classroom) {
        setSelectedClass(c);
        setDeleteError(null);
        setIsDeleteModalOpen(true);
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    Classes
                </h1>
                <button
                    onClick={() => {
                        setFormState({});
                        setIsAddModalOpen(true);
                    }}
                    className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                    <Plus size={18} />
                    Add Class
                </button>
            </div>

            {/* Search */}
            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search classes..."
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
                                {["Class Name", "Level", "Students", "Actions"].map((h) => (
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
                            {filteredClasses.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="text-center py-10 text-muted-light dark:text-muted-dark"
                                    >
                                        No classes found.
                                    </td>
                                </tr>
                            ) : (
                                filteredClasses.map((c) => (
                                    <tr
                                        key={c.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            {c.name}
                                        </td>
                                        <td className="px-4 py-3 text-muted-light dark:text-muted-dark">
                                            {c.level}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                {c._count?.students || 0} students
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(c)}
                                                    className="p-1 text-gray-500 hover:text-primary transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(c)}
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
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add New Class</h3>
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

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Class Name
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="e.g. JSS 1A"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                    {formState.errors?.name && (
                                        <p className="text-xs text-red-500 mt-1">{formState.errors.name[0]}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Level
                                    </label>
                                    <input
                                        name="level"
                                        type="text"
                                        required
                                        placeholder="e.g. JSS 1"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                    {formState.errors?.level && (
                                        <p className="text-xs text-red-500 mt-1">{formState.errors.level[0]}</p>
                                    )}
                                </div>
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
                                    {isLoading ? "Saving..." : "Add Class"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Class</h3>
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

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Class Name
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        defaultValue={selectedClass.name}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Level
                                    </label>
                                    <input
                                        name="level"
                                        type="text"
                                        defaultValue={selectedClass.level}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                </div>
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
            {isDeleteModalOpen && selectedClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirm Delete</h3>
                        {deleteError && (
                            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                                {deleteError}
                            </div>
                        )}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong>{selectedClass.name}</strong>? This action cannot be undone.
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
