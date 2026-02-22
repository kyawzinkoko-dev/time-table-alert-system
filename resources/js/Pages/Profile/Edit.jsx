import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, usePage } from "@inertiajs/react";
import UpdatePasswordForm from "./Partials/UpdatePasswordForm";
import UpdateProfileInformationForm from "./Partials/UpdateProfileInformationForm";
import { UserCircle, Lock, ShieldCheck } from "lucide-react";

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;

    return (
        <AuthenticatedLayout header="Account Settings">
            <Head title="My Profile" />

            <div className="max-w-7xl mx-auto space-y-10 pb-20 px-4 sm:px-6 lg:px-8">
                {/* Header Welcome Section */}
                <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-indigo-100">
                    <div className="absolute -right-10 -top-10 opacity-10">
                        <UserCircle size={240} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-indigo-400 font-black uppercase text-[10px] tracking-[0.3em] mb-2">
                            Personal Portal
                        </p>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter italic">
                            Hey, {auth.user.name}
                        </h1>
                        <p className="text-slate-400 text-xs font-bold mt-2 uppercase tracking-widest">
                            Manage your security and account information
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Left Side: Info and Context */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                            <div className="h-12 w-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                                <ShieldCheck size={24} />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">
                                Account Security
                            </h3>
                            <p className="text-slate-500 text-sm font-medium leading-relaxed">
                                Ensure your account is using a long, random
                                password to stay secure. Your role is locked to{" "}
                                <span className="text-indigo-600 font-bold uppercase">
                                    {auth.user.role}
                                </span>
                                .
                            </p>
                        </div>
                    </div>

                    {/* Right Side: Forms */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Profile Info Form */}
                        <div className="bg-white p-8 sm:p-12 rounded-[3.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <UserCircle size={80} />
                            </div>
                            <div className="max-w-xl">
                                <UpdateProfileInformationForm
                                    mustVerifyEmail={mustVerifyEmail}
                                    status={status}
                                />
                            </div>
                        </div>

                        {/* Password Form */}
                        <div className="bg-white p-8 sm:p-12 rounded-[3.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <Lock size={80} />
                            </div>
                            <div className="max-w-xl">
                                <UpdatePasswordForm />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
