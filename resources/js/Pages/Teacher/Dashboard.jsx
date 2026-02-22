import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import {
    Users,
    Search,
    Filter,
    GraduationCap,
    UserCircle,
    Mail,
} from "lucide-react";
import { useState, useMemo } from "react";

export default function Dashboard({
    auth,
    majorName,
    stats,
    students,
    academicYears,
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedYear, setSelectedYear] = useState("all");

    // Memoized filter logic: This now filters against the FULL list of students
    const filteredStudents = useMemo(() => {
        return students.filter((student) => {
            const matchesSearch =
                student.name
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                student.email
                    ?.toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                student.roll_no
                    ?.toLowerCase()
                    .includes(searchQuery.toLowerCase());

            const matchesYear =
                selectedYear === "all" ||
                student.academic_year_id?.toString() === selectedYear;

            return matchesSearch && matchesYear;
        });
    }, [searchQuery, selectedYear, students]);

    return (
        <AuthenticatedLayout user={auth.user} header="Teacher Dashboard">
            <Head title="Dashboard" />

            <div className="max-w-[1600px] mx-auto space-y-8 pb-10 px-4">
                {/* --- STATS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="md:col-span-2 bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl shadow-slate-200 flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute -right-4 -bottom-4 opacity-10">
                            <GraduationCap size={120} />
                        </div>
                        <p className="text-indigo-400 font-black uppercase text-[10px] tracking-[0.3em] mb-3">
                            Department Head
                        </p>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none">
                            {majorName}
                        </h2>
                    </div>

                    {stats.map((year) => (
                        <div
                            key={year.id}
                            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-indigo-200 transition-all"
                        >
                            <div className="h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <Users size={20} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-slate-900 tabular-nums">
                                    {year.students_count || 0}
                                </p>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                    {year.name} Students
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* --- STUDENT DIRECTORY --- */}
                <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row gap-6 justify-between items-center bg-slate-50/30">
                        <div className="relative w-full md:w-1/3">
                            <Search
                                className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                                size={18}
                            />
                            <input
                                type="text"
                                placeholder="Search name, email, or roll no..."
                                className="w-full pl-14 pr-6 py-4 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 font-bold text-sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <div className="flex items-center gap-3 bg-white px-5 py-2 rounded-2xl shadow-sm border border-slate-100">
                                <Filter className="text-indigo-500" size={16} />
                                <select
                                    className="border-none focus:ring-0 font-black text-[11px] uppercase py-2 bg-transparent cursor-pointer"
                                    value={selectedYear}
                                    onChange={(e) =>
                                        setSelectedYear(e.target.value)
                                    }
                                >
                                    <option value="all">
                                        All Academic Years
                                    </option>
                                    {academicYears.map((year) => (
                                        <option
                                            key={year.id}
                                            value={year.id.toString()}
                                        >
                                            {year.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-slate-50">
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">
                                        Student
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">
                                        Roll Number
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">
                                        Year
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">
                                        Contact
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredStudents.length > 0 ? (
                                    filteredStudents.map((student) => (
                                        <tr
                                            key={student.id}
                                            className="group hover:bg-indigo-50/30 transition-all"
                                        >
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                                        <UserCircle size={28} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-900 uppercase text-sm tracking-tight">
                                                            {student.name}
                                                        </p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase">
                                                            Registered
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-slate-200">
                                                    {student.roll_no || "N/A"}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase group-hover:bg-white transition-colors">
                                                    {student.academic_year
                                                        ?.name || "Unassigned"}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Mail
                                                        size={14}
                                                        className="text-indigo-400"
                                                    />
                                                    <span className="text-xs font-bold">
                                                        {student.email}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="px-10 py-32 text-center"
                                        >
                                            <p className="text-slate-400 font-black uppercase text-xs tracking-widest">
                                                No matching students found
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Total Count Footer */}
                    <div className="p-8 border-t border-slate-100 bg-slate-50/30">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                            Total Students Displayed: {filteredStudents.length}
                        </p>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
