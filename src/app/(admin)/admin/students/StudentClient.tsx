"use client";

import { useState } from "react";
import { Plus, Search, MoreVertical, Edit2, Trash2, X } from "lucide-react";
import { StudentFormState, createStudent, updateStudent, deleteStudent } from "./actions";
import { useRouter } from "next/navigation";

type Student = {
    id: string;
    admissionNumber: string;
    fullName: string;
    user: {
        email: string;
        firstName: string;
        lastName: string;
    };
    classRoom: {
        id: string;
        name: string;
    } | null;
    createdAt: Date;
};

type ClassOption = {
    id: string;
    name: string;
};

export default function StudentClient({
    students,
    classes,
}: {
    students: Student[];
    classes: ClassOption[];
}) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [formState, setFormState] = useState<StudentFormState>({});

    const router = useRouter();

    const filteredStudents = students.filter(
        (s) =>
            s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    async function handleAddSubmit(formData: FormData) {
        setIsLoading(true);
        const result = await createStudent({}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsAddModalOpen(false);
            setFormState({});
            router.refresh(); // Ensure the table updates
        }
    }

    async function handleEditSubmit(formData: FormData) {
        if (!selectedStudent) return;
        setIsLoading(true);
        const result = await updateStudent(selectedStudent.id, {}, formData);
        setIsLoading(false);

        if (result.error || result.errors) {
            setFormState(result);
        } else {
            setIsEditModalOpen(false);
            setSelectedStudent(null);
            setFormState({});
            router.refresh();
        }
    }

    async function handleDelete() {
        if (!selectedStudent) return;
        setIsLoading(true);
        await deleteStudent(selectedStudent.id);
        setIsLoading(false);
        setIsDeleteModalOpen(false);
        setSelectedStudent(null);
        router.refresh();
    }

    function openEditModal(student: Student) {
        setSelectedStudent(student);
        setFormState({});
        setIsEditModalOpen(true);
    }

    function openDeleteModal(student: Student) {
        setSelectedStudent(student);
        setIsDeleteModalOpen(true);
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    Students
                </h1>
                <button
                    onClick={() => {
                        setFormState({});
                        setIsAddModalOpen(true);
                    }}
                    className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                    <Plus size={18} />
                    Add Student
                </button>
            </div>

            {/* Search */}
            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search students by name, email, or admission no..."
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
                                {["Adm. No.", "Name", "Email", "Class", "Enrolled", "Actions"].map((h) => (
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
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center py-10 text-muted-light dark:text-muted-dark"
                                    >
                                        No students found.
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((s) => (
                                    <tr
                                        key={s.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-4 py-3 font-mono text-xs text-gray-500">
                                            {s.admissionNumber}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            {s.fullName}
                                        </td>
                                        <td className="px-4 py-3 text-muted-light dark:text-muted-dark">
                                            {s.user.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            {s.classRoom?.name ?? <span className="text-gray-400">—</span>}
                                        </td>
                                        <td className="px-4 py-3 text-gray-400">
                                            {new Date(s.createdAt).toLocaleDateString()}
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
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add New Student</h3>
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

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Admission Number
                                    </label>
                                    <input
                                        name="admissionNumber"
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                    />
                                    {formState.errors?.admissionNumber && (
                                        <p className="text-xs text-red-500 mt-1">{formState.errors.admissionNumber[0]}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Class
                                    </label>
                                    <select
                                        name="classId"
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
                                    {isLoading ? "Saving..." : "Add Student"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Student</h3>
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
                                        defaultValue={selectedStudent.user.firstName}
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
                                        defaultValue={selectedStudent.user.lastName}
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
                                    defaultValue={selectedStudent.user.email}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-zinc-800 focus:ring-primary focus:border-primary"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Admission Number
                                    </label>
                                    <input
                                        name="admissionNumber"
                                        type="text"
                                        defaultValue={selectedStudent.admissionNumber}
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
                                        defaultValue={selectedStudent.classRoom?.id || ""}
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
            {isDeleteModalOpen && selectedStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirm Delete</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong>{selectedStudent.fullName}</strong>? This action cannot be undone and will delete their user account as well.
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
