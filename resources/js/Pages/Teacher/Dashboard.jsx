import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Users,
    Search,
    Filter,
    GraduationCap,
    UserCircle,
    Mail,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";

export default function Dashboard({
    auth,
    majorName,
    stats,
    students,
    academicYears,
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedYear, setSelectedYear] = useState("all");
    console.log(students)
    // Local filter for the current paginated view
    const filteredStudents = students?.filter((student) => {
        const matchesSearch =
            student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            student.email?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesYear =
            selectedYear === "all" ||
            student.academic_year_id?.toString() === selectedYear;
        return matchesSearch && matchesYear;
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Teacher Dashboard" />

            <div className="max-w-[1600px] mx-auto space-y-8 pb-10 px-4 sm:px-6">
                {/* --- STATS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
                    <div className="md:col-span-2 bg-slate-900 p-8 rounded-[3rem] text-white shadow-xl flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute -right-6 -bottom-6 opacity-10">
                            <GraduationCap size={140} />
                        </div>
                        <p className="text-indigo-400 font-black uppercase text-[10px] tracking-[0.3em] mb-3">
                            Department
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
                            <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                <Users size={24} />
                            </div>
                            <div>
                                <p className="text-4xl font-black text-slate-900 tabular-nums">
                                    {year.students_count || 0}
                                </p>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">
                                    {year.name} Students
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* --- STUDENT LIST --- */}
                <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-8 border-b border-slate-100 flex flex-col lg:flex-row gap-6 justify-between items-center bg-slate-50/30">
                        <div className="relative w-full lg:w-96">
                            <Search
                                className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"
                                size={20}
                            />
                            <input
                                type="text"
                                placeholder="Search current page..."
                                className="w-full pl-14 pr-6 py-4 bg-white border-2 border-slate-50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-bold text-sm transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full lg:w-auto">
                            <Filter
                                className="text-slate-400 hidden sm:block"
                                size={18}
                            />
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setSelectedYear("all")}
                                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${selectedYear === "all" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"}`}
                                >
                                    All
                                </button>
                                {academicYears.map((year) => (
                                    <button
                                        key={year.id}
                                        onClick={() =>
                                            setSelectedYear(year.id.toString())
                                        }
                                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${selectedYear === year.id.toString() ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"}`}
                                    >
                                        {year.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-slate-50">
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                        Student
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                        Roll Number
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                        Year
                                    </th>
                                    <th className="px-10 py-6 text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                        Contact
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredStudents?.map((student) => (
                                    <tr
                                        key={student.id}
                                        className="group hover:bg-slate-50/50 transition-all"
                                    >
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                                                    <UserCircle size={24} />
                                                </div>
                                                <p className="font-black text-slate-900 uppercase text-sm">
                                                    {student.name}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase group-hover:bg-white transition-colors">
                                                {student.roll_number?.name ||
                                                    "N/A"}
                                            </span>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase group-hover:bg-white transition-colors">
                                                {student.academic_year?.name ||
                                                    "N/A"}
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
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="p-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/30">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                            Showing {students.from}-{students.to} of{" "}
                            {students.total} Students
                        </p>
                        {/* Replace your current students.links.map with this */}
                        <div className="flex items-center gap-2">
                            {students.links?.map((link, i) => {
                                // If there is no URL (like for the '...' or disabled buttons),
                                // render a div/span instead of a Link to prevent Ziggy from crashing.
                                if (!link.url) {
                                    return (
                                        <span
                                            key={i}
                                            className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase bg-white text-slate-300 border border-slate-50 cursor-not-allowed"
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    );
                                }

                                return (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        // Important: remove 'as="button"' if you are having issues with Ziggy
                                        className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${
                                            link.active
                                                ? "bg-slate-900 text-white shadow-xl scale-110"
                                                : "bg-white text-slate-400 border border-slate-100 hover:bg-indigo-50 hover:text-indigo-600"
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
