import { Link, useForm } from "@inertiajs/react";
import { LogOut, ChevronRight } from "lucide-react"; // Added icons for better UX

export default function AdminLayout({ auth, majors, children }) {
    const { post } = useForm();

    const handleLogout = (e) => {
        e.preventDefault();
        post(route("logout"));
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl">
                {/* Logo Section */}
                <div className="p-6 border-b border-slate-800/50">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-black text-sm">
                            UA
                        </div>
                        <span className="text-xl font-black tracking-tighter uppercase italic">
                            UniAdmin
                        </span>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                    <Link
                        href="/admin/dashboard"
                        className="flex items-center justify-between p-3 text-sm font-bold hover:bg-slate-800 rounded-xl transition-all group"
                    >
                        <span>Dashboard</span>
                        <ChevronRight
                            size={14}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                    </Link>

                    <div className="pt-6 pb-2 px-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        Management
                    </div>
                    <Link
                        href="/admin/majors"
                        className="block p-3 text-sm font-bold hover:bg-slate-800 rounded-xl transition-all"
                    >
                        Majors & Years
                    </Link>
                    <Link
                        href="/admin/modules"
                        className="block p-3 text-sm font-bold hover:bg-slate-800 rounded-xl transition-all"
                    >
                        Modules Catalog
                    </Link>
                    <Link
                        href="/admin/users"
                        className="block p-3 text-sm font-bold hover:bg-slate-800 rounded-xl transition-all"
                    >
                        Teachers
                    </Link>
                    <Link
                        href={route("admin.students.index")}
                        className="block p-3 text-sm font-bold hover:bg-slate-800 rounded-xl transition-all"
                    >
                        Student Roster
                    </Link>

                    <div className="pt-6 pb-2 px-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        Quick Access
                    </div>
                    {majors?.map((major) => (
                        <Link
                            key={major.id}
                            href={`/admin/majors/${major.id}`}
                            className="block px-3 py-2 text-[13px] font-medium text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg truncate transition-colors"
                        >
                            {major.name}
                        </Link>
                    ))}
                </nav>

                {/* --- LOGOUT SECTION (Pinned to Bottom) --- */}
                <div className="p-4 border-t border-slate-800/50 bg-slate-900/50">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 p-3 text-sm font-bold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all group"
                    >
                        <div className="bg-rose-500/10 p-2 rounded-lg group-hover:bg-rose-500/20 transition-colors">
                            <LogOut size={16} />
                        </div>
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-10 bg-[#f8fafc]">
                {children}
            </main>
        </div>
    );
}
