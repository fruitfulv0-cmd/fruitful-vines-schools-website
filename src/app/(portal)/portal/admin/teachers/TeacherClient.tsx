"use client";

import { useState } from "react";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";
import { TeacherFormState, createTeacher, updateTeacher, deleteTeacher } from "./actions";
import { useRouter } from "next/navigation";

type Teacher = {
    id: string;
    fullName: string;
    user: {
        email: string;
        firstName: string;
        lastName: string;
    };
    assignments: {
        classRoom: {
            name: string;
        };
    }[];
    createdAt: Date;
};

export default function TeacherClient({ teachers }: { teachers: Teacher[] }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [formState, setFormState] = useState<TeacherFormState>({});

    const router = useRouter();

    const filteredTeachers = teachers.filter(
        (t) =>
            t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    async function handleAddSubmit(formData: FormData) {
        setIsLoading(true);
        const result = await createTeacher({}, formData);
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
        if (!selectedTeacher) return;
        setIsLoading(true);
        const result = await updateTeacher(selectedTeacher.id, {}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsEditModalOpen(false);
            setSelectedTeacher(null);
            setFormState({});
            router.refresh();
        }
    }

    async function handleDelete() {
        if (!selectedTeacher) return;
        setIsLoading(true);
        await deleteTeacher(selectedTeacher.id);
        setIsLoading(false);
        setIsDeleteModalOpen(false);
        setSelectedTeacher(null);
        router.refresh(); // Ensure the table updates
    }

    function openEditModal(teacher: Teacher) {
        setSelectedTeacher(teacher);
        setFormState({});
        setIsEditModalOpen(true);
    }

    function openDeleteModal(teacher: Teacher) {
        setSelectedTeacher(teacher);
        setIsDeleteModalOpen(true);
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    Teachers
                </h1>
                <button
                    onClick={() => {
                        setFormState({});
                        setIsAddModalOpen(true);
                    }}
                    className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                    <Plus size={18} />
                    Add Teacher
                </button>
            </div>

            {/* Search */}
            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search teachers by name or email..."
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
                                {["Name", "Email", "Assigned Classes", "Joined", "Actions"].map((h) => (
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
                            {filteredTeachers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center py-10 text-muted-light dark:text-muted-dark"
                                    >
                                        No teachers found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTeachers.map((t) => (
                                    <tr
                                        key={t.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            {t.fullName}
                                        </td>
                                        <td className="px-4 py-3 text-muted-light dark:text-muted-dark">
                                            {t.user.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            {t.assignments.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {t.assignments.map((a, i) => (
                                                        <span
                                                            key={i}
                                                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                                        >
                                                            {a.classRoom.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-gray-400">
                                            {new Date(t.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(t)}
                                                    className="p-1 text-gray-500 hover:text-primary transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(t)}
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
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add New Teacher</h3>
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
                                        First Name
                                    </label>
                                    <input
                                        name="firstName"
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                    {formState.errors?.firstName && (
                                        <p className="text-xs text-red-500 mt-1">{formState.errors.firstName[0]}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Last Name
                                    </label>
                                    <input
                                        name="lastName"
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                    {formState.errors?.lastName && (
                                        <p className="text-xs text-red-500 mt-1">{formState.errors.lastName[0]}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                />
                                {formState.errors?.email && (
                                    <p className="text-xs text-red-500 mt-1">{formState.errors.email[0]}</p>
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
                                    {isLoading ? "Saving..." : "Add Teacher"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Teacher</h3>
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
                                        First Name
                                    </label>
                                    <input
                                        name="firstName"
                                        type="text"
                                        defaultValue={selectedTeacher.user.firstName}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Last Name
                                    </label>
                                    <input
                                        name="lastName"
                                        type="text"
                                        defaultValue={selectedTeacher.user.lastName}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    defaultValue={selectedTeacher.user.email}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                />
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
            {isDeleteModalOpen && selectedTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirm Delete</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong>{selectedTeacher.fullName}</strong>? This action cannot be undone and will delete their user account as well.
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
