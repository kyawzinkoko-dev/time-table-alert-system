import React, { useState, useEffect } from "react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Head, useForm, router, Link } from "@inertiajs/react";
import { Plus, Pencil, Trash2,  Mail, Info, X, Search, Filter } from "lucide-react";
import pickBy from "lodash/pickBy"; // Optional: npm install lodash

export default function Index({
    auth,
    students,
    majors,
    academicYears,
    filters,
    yearCounts,
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);

    // 1. Keep search state separate from the direct router calls
    const [searchValues, setSearchValues] = useState({
        search: filters.search || "",
        major: filters.major || "",
        year: filters.year || "",
    });

    // 2. Debounced Search (Only for the TEXT input)
    useEffect(() => {
        // Only trigger if the search string is different from the URL filter
        // to prevent resetting pagination on initial load or page change
        if (searchValues.search === (filters.search || "")) return;

        const timer = setTimeout(() => {
            router.get(route("admin.students.index"), pickBy(searchValues), {
                preserveState: true,
                replace: true,
            });
        }, 400);
        return () => clearTimeout(timer);
    }, [searchValues.search]);

    // 3. Instant Filter for Dropdowns (Don't use useEffect for these)
    const handleFilterChange = (key, value) => {
        const newFilters = { ...searchValues, [key]: value };
        setSearchValues(newFilters);

        // Dropdowns should trigger instantly and reset to page 1
        router.get(route("admin.students.index"), pickBy(newFilters), {
            preserveState: true,
        });
    };
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: "",
            email: "",
            major_id: "",
            academic_year_id: "",
            roll_no:""
        });

    const submit = (e) => {
        e.preventDefault();
        if (editingStudent) {
            put(route("admin.students.update", editingStudent.id), {
                onSuccess: () => setIsModalOpen(false),
            });
        } else {
            post(route("admin.students.store"), {
                onSuccess: () => {
                    reset();
                    setIsModalOpen(false);
                },
            });
        }
    };

    return (
        <AdminLayout auth={auth} majors={majors}>
            <Head title="Student Roster" />

            <div className="max-w-7xl mx-auto space-y-8 pb-10">
                {/* 1. YEAR STATS CARDS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {yearCounts.map((yc) => (
                        <div
                            key={yc.id}
                            className="bg-white border border-slate-200 p-6 rounded-[2rem] shadow-sm"
                        >
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                {yc.name}
                            </p>
                            <div className="flex items-end gap-2">
                                <span className="text-3xl font-black text-slate-900">
                                    {yc.students_count}
                                </span>
                                <span className="text-xs font-bold text-slate-400 pb-1 uppercase">
                                    Students
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 2. HEADER & SEARCH BAR */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex items-center gap-4 w-full lg:max-w-3xl">
                        <div className="relative flex-1 group">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors"
                                size={18}
                            />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all outline-none"
                                value={searchValues.search}
                                onChange={(e) =>
                                    setSearchValues({
                                        ...searchValues,
                                        search: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <select
                            className="bg-white border border-slate-200 rounded-2xl py-4 px-4 text-sm font-bold outline-none focus:border-indigo-500"
                            value={searchValues.major}
                            onChange={(e) =>
                                handleFilterChange("major", e.target.value)
                            }
                        >
                            <option value="">All Majors</option>
                            {majors.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.name}
                                </option>
                            ))}
                        </select>
                        <select
                            className="bg-white border border-slate-200 rounded-2xl py-4 px-4 text-sm font-bold outline-none focus:border-indigo-500"
                            value={searchValues.year}
                            onChange={(e) =>
                                handleFilterChange("year", e.target.value)
                            }
                        >
                            <option value="">All Levels</option>
                            {academicYears.map((y) => (
                                <option key={y.id} value={y.id}>
                                    {y.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={() => {
                            setEditingStudent(null);
                            reset();
                            setIsModalOpen(true);
                        }}
                        className="w-full lg:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
                    >
                        <Plus size={18} strokeWidth={3} /> Add Student
                    </button>
                </div>

                {/* 3. TABLE SECTION */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-6 text-[10px] font-black uppercase text-slate-400">
                                    Student
                                </th>
                                <th className="p-6 text-[10px] font-black uppercase text-slate-400">
                                    Roll No
                                </th>
                                <th className="p-6 text-[10px] font-black uppercase text-slate-400">
                                    Major
                                </th>
                                <th className="p-6 text-[10px] font-black uppercase text-slate-400 text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {students.data.length > 0 ? (
                                students.data.map((student) => (
                                    <tr
                                        key={student.id}
                                        className="hover:bg-slate-50/30 transition-colors group"
                                    >
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all font-black text-xs">
                                                    {student.name
                                                        .substring(0, 2)
                                                        .toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-black text-slate-800 uppercase leading-none mb-1">
                                                        {student.name}
                                                    </div>
                                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
                                                        {student.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className=" font-bold text-slate-400 uppercase tracking-tighter">
                                                {student.roll_no}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-indigo-600 uppercase">
                                                    {student.major?.name}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">
                                                    {
                                                        student.academic_year
                                                            ?.name
                                                    }
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingStudent(
                                                            student,
                                                        );
                                                        setData({
                                                            name: student.name,
                                                            email: student.email,
                                                            major_id:
                                                                student.major_id,
                                                            academic_year_id:
                                                                student.academic_year_id,
                                                            roll_no:student.roll_no
                                                        });
                                                        setIsModalOpen(true);
                                                    }}
                                                    className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(
                                                            "Delete student?",
                                                        ) &&
                                                        router.delete(
                                                            route(
                                                                "admin.students.destroy",
                                                                student.id,
                                                            ),
                                                        )
                                                    }
                                                    className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="3"
                                        className="p-20 text-center"
                                    >
                                        <div className="flex flex-col items-center opacity-30">
                                            <Search
                                                size={40}
                                                className="mb-4"
                                            />
                                            <p className="font-black uppercase text-sm">
                                                No students found matches your
                                                search
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="flex justify-center gap-2">
                    {students.links.map((link, i) => (
                        <Link
                            key={i}
                            href={link.url || "#"}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${link.active ? "bg-indigo-600 text-white" : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-50"} ${!link.url && "opacity-30 pointer-events-none"}`}
                        />
                    ))}
                </div>
            </div>

            {/* Modal remains the same structure you had, just ensure setIsModalOpen(false) on success */}
            {/* ... [Insert Modal Code here] ... */}

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                                {editingStudent
                                    ? "Update Records"
                                    : "Register Student"}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {!editingStudent && (
                            <div className="mb-6 flex items-start gap-3 bg-amber-50 border border-amber-100 p-4 rounded-2xl">
                                <Info
                                    className="text-amber-500 shrink-0 mt-0.5"
                                    size={18}
                                />
                                <p className="text-[11px] font-bold text-amber-700 leading-relaxed uppercase">
                                    Default Password will be set to{" "}
                                    <span className="underline">
                                        password123
                                    </span>
                                    . Students can change this later from their
                                    profile.
                                </p>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                                    Full Legal Name
                                </label>
                                <input
                                    required
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1 focus:border-indigo-500 outline-none transition-all"
                                />
                                {errors.name && (
                                    <p className="text-rose-500 text-[10px] font-bold mt-1 ml-2">
                                        {errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-row gap-3">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                                        University Email
                                    </label>
                                    <input
                                        required
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1 focus:border-indigo-500 outline-none transition-all"
                                    />
                                    {errors.email && (
                                        <p className="text-rose-500 text-[10px] font-bold mt-1 ml-2">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                                        Roll No
                                    </label>
                                    <input
                                        required
                                        type="text"
                                        value={data.roll_no}
                                        onChange={(e) =>
                                            setData("roll_no", e.target.value)
                                        }
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1 focus:border-indigo-500 outline-none transition-all"
                                    />
                                    {errors.roll_no && (
                                        <p className="text-rose-500 text-[10px] font-bold mt-1 ml-2">
                                            {errors.roll_no}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                                        Assigned Major
                                    </label>
                                    <select
                                        required
                                        value={data.major_id}
                                        onChange={(e) =>
                                            setData("major_id", e.target.value)
                                        }
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1 focus:border-indigo-500 outline-none transition-all"
                                    >
                                        <option value="">Choose...</option>
                                        {majors.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                                        Academic Level
                                    </label>
                                    <select
                                        required
                                        value={data.academic_year_id}
                                        onChange={(e) =>
                                            setData(
                                                "academic_year_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1 focus:border-indigo-500 outline-none transition-all"
                                    >
                                        <option value="">Choose...</option>
                                        {academicYears.map((y) => (
                                            <option key={y.id} value={y.id}>
                                                {y.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button
                                disabled={processing}
                                className="w-full bg-indigo-600 text-white rounded-[1.5rem] p-5 font-black uppercase shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 mt-4"
                            >
                                {processing
                                    ? "Processing..."
                                    : editingStudent
                                      ? "Update Details"
                                      : "Finalize Registration"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
