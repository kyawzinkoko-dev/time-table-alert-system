import AdminLayout from "@/Layouts/AdminLayout";
import { useForm, Head, router } from "@inertiajs/react";
import { UserPlus, Filter, ShieldCheck, Trash2, Search } from "lucide-react";
import toast from "react-hot-toast";

export default function UserIndex({ auth, users, majors, filters }) {
    // Form is now much simpler
    const { data, setData, post, processing, reset, errors } = useForm({
        name: "",
        email: "",
        major_id: "",
    });

    const handleFilter = (majorId) => {
        router.get(
            route("admin.users.index"),
            { major_id: majorId },
            {
                preserveState: true,
                replace: true,
            },
        );
    };
    const deleteUser = (id, name) => {
        if (
            confirm(
                `Are you sure you want to remove ${name}? This action cannot be undone.`,
            )
        ) {
            router.delete(route("admin.users.destroy", id), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Teacher removed");
                },
            });
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("admin.users.store"), { onSuccess: () => reset() });
    };

    return (
        <AdminLayout auth={auth} majors={majors}>
            <Head title="Faculty Management" />

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="w-full lg:w-1/4">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-6">
                        <div className="bg-indigo-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4">
                            <UserPlus className="text-indigo-600" size={20} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-1">
                            Add Teacher
                        </h2>
                        <p className="text-xs text-slate-400 mb-6 font-medium">
                            Default pass:{" "}
                            <span className="font-bold text-slate-600">
                                password123
                            </span>
                        </p>

                        <form onSubmit={submit} className="space-y-4">
                            <InputField
                                label="Full Name"
                                value={data.name}
                                onChange={(v) => setData("name", v)}
                                error={errors.name}
                                placeholder="Dr. John Doe"
                            />
                            <InputField
                                label="Email Address"
                                type="email"
                                value={data.email}
                                onChange={(v) => setData("email", v)}
                                error={errors.email}
                                placeholder="john@uni.edu"
                            />
                            <SelectField
                                label="Assign to Major"
                                value={data.major_id}
                                onChange={(v) => setData("major_id", v)}
                                options={majors}
                                error={errors.major_id}
                            />

                            <button
                                disabled={processing}
                                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200"
                            >
                                {processing
                                    ? "Registering..."
                                    : "Register Teacher"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* 2. Filtered Teacher Table */}
                <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3">
                            <Filter size={16} className="text-slate-400" />
                            <select
                                className="border-none text-sm font-bold text-slate-600 focus:ring-0"
                                value={filters.major_id || ""}
                                onChange={(e) => handleFilter(e.target.value)}
                            >
                                <option value="">Show All Departments</option>
                                {majors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Total Teachers: {users.length}
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 border-b">
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <th className="p-5">Teacher</th>
                                    <th className="p-5">Department</th>

                                    <th className="p-5"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {users.length > 0 ? (
                                    users.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="hover:bg-slate-50/30 transition"
                                        >
                                            <td className="p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-black">
                                                        {user.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold text-slate-800">
                                                            {user.name}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-medium">
                                                            {user.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                                                    {user.major?.name}
                                                </span>
                                            </td>

                                            <td className="p-5 text-right">
                                                <button
                                                    onClick={() =>
                                                        deleteUser(
                                                            user.id,
                                                            user.name,
                                                        )
                                                    }
                                                    className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all group"
                                                    title="Delete Teacher"
                                                >
                                                    <Trash2
                                                        size={16}
                                                        className="group-hover:scale-110 transition-transform"
                                                    />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-20 text-center text-slate-400 text-sm italic"
                                        >
                                            No teachers found for this
                                            department.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

const InputField = ({ label, value, onChange, type = "text", error }) => (
    <div>
        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
            {label}
        </label>
        <input
            type={type}
            className="w-full rounded-xl border-slate-200 text-sm focus:ring-indigo-500"
            value={value}
            onChange={(e) => onChange(e.target.value)}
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
