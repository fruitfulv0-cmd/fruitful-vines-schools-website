"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { exploreData } from "./actions";
import { Download, Filter, Search } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";

export default function ExplorerClient({ classes }: { classes: { id: string; name: string }[] }) {
    const [entity, setEntity] = useState<"student" | "teacher">("student");
    const [filters, setFilters] = useState({
        classId: "all",
        status: "all",
    });
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    async function handleSearch() {
        setLoading(true);
        const res = await exploreData(entity, filters);
        setData(res);
        setHasSearched(true);
        setLoading(false);
    }

    function handleExport() {
        if (!data.length) return;

        const headers = Object.keys(data[0]).filter(k => k !== "id");
        const csvContent = [
            headers.join(","),
            ...data.map(row => headers.map(h => `"${row[h] || ""}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `${entity}_export_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter size={20} />
                        Data Filters
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Entity</label>
                            <Select value={entity} onChange={(e) => setEntity(e.target.value as any)}>
                                <option value="student">Students</option>
                                <option value="teacher">Teachers</option>
                            </Select>
                        </div>

                        {entity === "student" && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Class</label>
                                    <Select
                                        value={filters.classId}
                                        onChange={(e) => setFilters(prev => ({ ...prev, classId: e.target.value }))}
                                    >
                                        <option value="all">All Classes</option>
                                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </Select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Status</label>
                                    <Select
                                        value={filters.status}
                                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                    </Select>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button onClick={handleSearch} disabled={loading} className="gap-2">
                            <Search size={16} />
                            {loading ? "Fetching..." : "Run Query"}
                        </Button>
                        {data.length > 0 && (
                            <Button onClick={handleExport} variant="outline" className="gap-2">
                                <Download size={16} />
                                Export CSV
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {hasSearched && (
                <Card>
                    <CardContent className="p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            {data.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No records found matching your filters.</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            {Object.keys(data[0]).filter(k => k !== "id").map(header => (
                                                <TableHead key={header} className="whitespace-nowrap">{header}</TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {data.map((row) => (
                                            <TableRow key={row.id}>
                                                {Object.entries(row).filter(([k]) => k !== "id").map(([key, val]) => (
                                                    <TableCell key={key} className="whitespace-nowrap">
                                                        {val as React.ReactNode}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                        {data.length > 0 && (
                            <div className="p-4 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 text-right">
                                Showing {data.length} records • Limit 500
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
