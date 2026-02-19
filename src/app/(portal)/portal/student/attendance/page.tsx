import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { format } from "date-fns";
import { Calendar } from "lucide-react";

export const metadata: Metadata = {
    title: "My Attendance | Student Portal",
};

export default async function StudentAttendancePage() {
    const session = await auth();
    if (!session || session.user.role !== "student") redirect("/portal/login");

    const attendance = await (prisma as any).attendanceRecord.findMany({
        where: {
            studentProfile: { userId: session.user.id },
        },
        orderBy: { date: "desc" },
        take: 30, // Last 30 records
        // include: {
        //     subject: false, 
        // },
    });

    // Calculate stats
    const total = attendance.length;
    const present = attendance.filter((a: any) => a.status === "PRESENT").length;
    const absent = attendance.filter((a: any) => a.status === "ABSENT").length;
    const late = attendance.filter((a: any) => a.status === "LATE").length;

    const percentage = total > 0 ? Math.round((present / total) * 100) : 100;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-display font-bold text-navy dark:text-white">
                My Attendance Record
            </h1>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-2xl font-bold">{percentage}%</div>
                        <div className="text-xs text-gray-500">Attendance Rate</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-2xl font-bold text-green-600">{present}</div>
                        <div className="text-xs text-gray-500">Days Present</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-2xl font-bold text-red-600">{absent}</div>
                        <div className="text-xs text-gray-500">Days Absent</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-2xl font-bold text-yellow-600">{late}</div>
                        <div className="text-xs text-gray-500">Days Late</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        Recent History
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {attendance.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Day</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {attendance.map((record: any) => (
                                    <TableRow key={record.id}>
                                        <TableCell>{format(new Date(record.date), "MMM d, yyyy")}</TableCell>
                                        <TableCell>{format(new Date(record.date), "EEEE")}</TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                record.status === "PRESENT" ? "success" :
                                                    record.status === "ABSENT" ? "destructive" :
                                                        "warning"
                                            }>
                                                {record.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            No attendance records found.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
