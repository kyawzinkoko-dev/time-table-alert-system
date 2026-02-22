import AdminLayout from "@/Layouts/AdminLayout";
import { useForm, Head, router } from "@inertiajs/react";
import {
    Building2,
    Plus,
    Trash2,
    GraduationCap,
    BookOpen,
    ChevronRight,
    Search,
    LayoutGrid,
} from "lucide-react";
import { useState } from "react";

export default function MajorIndex({ auth, majors }) {
    const [searchQuery, setSearchQuery] = useState("");

    const { data, setData, post, processing, reset, errors } = useForm({
        name: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("admin.majors.store"), {
            onSuccess: () => {
                reset(); // Clears the input field
                setSearchQuery(""); // Clears the search so you can see your new entry
            },
        });
    };

    const filteredMajors = majors.filter((m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <AdminLayout auth={auth} majors={majors}>
            <Head title="Departments" />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* HEADER SECTION */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                        <LayoutGrid className="text-indigo-600" size={24} />
                        Departments
                    </h1>

                    {/* FIXED SEARCH BAR POSITIONING */}
                    <div className="relative w-full md:w-80">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="text-slate-400" size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Filter by name..."
                            className="block w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* ADD MAJOR FORM */}
                    <div className="lg:col-span-4">
                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-6">
                            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <Plus size={18} className="text-indigo-600" />{" "}
                                Quick Add
                            </h2>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <input
                                        type="text"
                                        className={`w-full rounded-xl border-slate-200 text-sm focus:ring-4 transition-all ${
                                            errors.name
                                                ? "border-rose-300"
                                                : "focus:ring-indigo-500/10"
                                        }`}
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        placeholder="Enter major name..."
                                    />
                                    {errors.name && (
                                        <p className="text-rose-500 text-[10px] mt-1 font-bold">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                                <button
                                    disabled={processing}
                                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all disabled:opacity-50"
                                >
                                    {processing ? "Saving..." : "Create Major"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 border-b border-slate-100">
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <th className="p-4">Name</th>
                                    <th className="p-4 text-center">Stats</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredMajors.map((m) => (
                                    <tr
                                        key={m.id}
                                        className="group hover:bg-slate-50/50 transition-colors"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                    <Building2 size={16} />
                                                </div>
                                                <span className="font-bold text-slate-700">
                                                    {m.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex justify-center gap-3">
                                                <Badge
                                                    icon={
                                                        <GraduationCap
                                                            size={12}
                                                        />
                                                    }
                                                    count={m.students_count}
                                                    color="indigo"
                                                />
                                                <Badge
                                                    icon={
                                                        <BookOpen size={12} />
                                                    }
                                                    count={m.modules_count}
                                                    color="emerald"
                                                />
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() =>
                                                    router.get(
                                                        route(
                                                            "admin.majors.show",
                                                            m.id,
                                                        ),
                                                    )
                                                }
                                                className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

// Sub-component for clean code
function Badge({ icon, count, color }) {
    const colors = {
        indigo: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
    };
    return (
        <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-black ${colors[color]}`}
        >
            {icon} {count || 0}
        </div>
    );
}
