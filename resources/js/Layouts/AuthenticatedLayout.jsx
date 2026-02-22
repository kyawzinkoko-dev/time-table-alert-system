import { useState } from "react";
import { Link, usePage } from "@inertiajs/react"; // 1. Import usePage
import { Toaster } from "react-hot-toast";
import {
    LayoutDashboard,
    Calendar,
    User,
    LogOut,
    Bell,
    Menu,
    X,
} from "lucide-react";

export default function AuthenticatedLayout({ header, children }) {
    // 2. Remove 'user' from props
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // 3. Get the user directly from the global Inertia shared data
    const { auth } = usePage().props;
    const user = auth.user;

    const navLinks = {
        teacher: [
            {
                name: "Dashboard",
                routeName: "teacher.dashboard",
                icon: LayoutDashboard,
            },
            {
                name: "My Schedule",
                routeName: "teacher.schedule",
                icon: Calendar,
            },
        ],
        student: [
            {
                name: "My Classes",
                routeName: "admin.dashboard",
                icon: Calendar,
            },
        ],
    };

    // 4. Use optional chaining just in case
    const currentLinks = user ? navLinks[user.role] || [] : [];

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            <Toaster position="top-right" />
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20">
                        <div className="flex items-center gap-10">
                            <div className="font-black text-2xl text-indigo-600 tracking-tighter italic uppercase">
                                UniAlert
                            </div>

                            <div className="hidden md:flex items-center gap-2">
                                {currentLinks.map((link) => {
                                    let isCurrent = false;
                                    let href = "#";
                                    try {
                                        if (link.routeName) {
                                            href = route(link.routeName);
                                            isCurrent = route().current(
                                                link.routeName,
                                            );
                                        }
                                    } catch (e) {
                                        href = "#";
                                    }

                                    return (
                                        <Link
                                            key={link.name}
                                            href={href}
                                            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-black transition-all ${
                                                isCurrent
                                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                                                    : "text-slate-500 hover:bg-slate-50"
                                            }`}
                                        >
                                            <link.icon size={18} />
                                            {link.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Profile Link */}
                            {user && (
                                <Link
                                    href={route("profile.edit")}
                                    className="flex items-center gap-3 group"
                                >
                                    <div className="text-right hidden sm:block">
                                        <p className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors">
                                            {user.name}
                                        </p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            {user.role}
                                        </p>
                                    </div>
                                    <div className="h-11 w-11 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 border-2 border-white shadow-sm group-hover:border-indigo-100 transition-all">
                                        <User size={20} />
                                    </div>
                                </Link>
                            )}

                            <Link
                                href={route("logout")}
                                method="post"
                                as="button"
                                className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                            >
                                <LogOut size={20} />
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="py-10">
                {header && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight italic">
                            {header}
                        </h2>
                    </div>
                )}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
