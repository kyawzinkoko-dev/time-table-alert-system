import AdminLayout from "@/Layouts/AdminLayout";
import { useForm, Head, router } from "@inertiajs/react";
import {
    BookOpen,
    Hash,
    Building2,
    Plus,
    Trash2,
    Filter,
    GraduationCap,
} from "lucide-react";

export default function ModuleIndex({
    auth,
    modules,
    majors,
    academicYears,
    filters,
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        module_code: "",
        major_id: "",
        academic_year_id: "",
        type: "major",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("admin.modules.store"), {
            onSuccess: () => reset(),
            preserveScroll: true,
        });
    };

    const handleDelete = (id, code) => {
        if (
            confirm(
                `Are you sure you want to delete ${code}? This will remove all associated schedules.`,
            )
        ) {
            router.delete(route("admin.modules.destroy", id));
        }
    };

    const handleFilter = (id) => {
        router.get(
            route("admin.modules.index"),
            { major_id: id },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout auth={auth} majors={majors}>
            <Head title="Modules Management" />

            <div className="flex flex-col lg:flex-row gap-8">
                {/* 1. REGISTRATION FORM */}
                <div className="w-full lg:w-1/3">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-6">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                            <Plus className="text-indigo-600" size={24} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-1">
                            New Module
                        </h2>
                        <p className="text-xs text-slate-500 mb-6 font-medium">
                            Add a subject to the academic catalog.
                        </p>

                        <form onSubmit={submit} className="space-y-4">
                            <SelectField
                                label="Department"
                                value={data.major_id}
                                onChange={(v) => setData("major_id", v)}
                                options={majors}
                                error={errors.major_id}
                            />

                            <SelectField
                                label="Target Academic Year"
                                value={data.academic_year_id}
                                onChange={(v) => setData("academic_year_id", v)}
                                options={academicYears}
                                error={errors.academic_year_id}
                            />
                            <InputField
                                label="Module Title"
                                value={data.name}
                                onChange={(v) => setData("name", v)}
                                error={errors.name}
                                placeholder="e.g. Data Structures"
                            />
                            <SelectField
                                label="Module Category"
                                value={data.type}
                                onChange={(v) => setData("type", v)}
                                options={[
                                    { id: "major", name: "Major Subject" },
                                    { id: "minor", name: "Minor Subject" },
                                ]}
                                error={errors.type}
                            />
                            <InputField
                                label="Module Code"
                                value={data.module_code}
                                onChange={(v) => setData("module_code", v)}
                                error={errors.module_code}
                                placeholder="e.g. CS-201"
                            />
                            <button
                                disabled={processing}
                                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200"
                            >
                                {processing ? "Registering..." : "Add Module"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* 2. MODULES TABLE */}
                <div className="flex-1 space-y-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Filter size={18} className="text-slate-400" />
                            <select
                                className="border-none text-sm font-bold text-slate-600 focus:ring-0"
                                value={filters.major_id || ""}
                                onChange={(e) => handleFilter(e.target.value)}
                            >
                                <option value="">All Departments</option>
                                {majors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Total: {modules.length}
                        </span>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 border-b">
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <th className="p-5">Code & Module</th>
                                    <th className="p-5">Department</th>
                                    <th className="p-5">Year</th>
                                    <th className="p-5"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {modules.map((mod) => (
                                    <tr
                                        key={mod.id}
                                        className="group hover:bg-slate-50/50 transition"
                                    >
                                        <td className="p-5">
                                            <div className="text-xs font-mono font-bold text-indigo-600 mb-1">
                                                {mod.module_code}
                                            </div>
                                            <div className="text-sm font-bold text-slate-800">
                                                {mod.name}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                                <Building2
                                                    size={14}
                                                    className="text-slate-300"
                                                />{" "}
                                                {mod.major?.name}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-600 text-[10px] font-black uppercase">
                                                {mod.academic_year?.name ||
                                                    "N/A"}
                                            </span>
                                        </td>
                                        <td className="p-5 text-right">
                                            <button
                                                onClick={() =>
                                                    handleDelete(
                                                        mod.id,
                                                        mod.module_code,
                                                    )
                                                }
                                                className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                            >
                                                <Trash2 size={18} />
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

// Reusable Components
const InputField = ({ label, value, onChange, error, placeholder }) => (
    <div>
        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
            {label}
        </label>
        <input
            className="w-full rounded-xl border-slate-200 text-sm focus:ring-indigo-500"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
        />
        {error && <p className="text-red-500 text-[10px] mt-1">{error}</p>}
    </div>
);

const SelectField = ({ label, value, onChange, options, error }) => (
    <div>
        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
            {label}
        </label>
        <select
            className="w-full rounded-xl border-slate-200 text-sm focus:ring-indigo-500"
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            <option value="">Select Option</option>
            {options.map((o) => (
                <option key={o.id} value={o.id}>
                    {o.name}
                </option>
            ))}
        </select>
        {error && <p className="text-red-500 text-[10px] mt-1">{error}</p>}
    </div>
);
