import { useEffect } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen flex flex-col sm:flex-row bg-gray-50">
            <Head title="Log in" />

            {/* Left Side: Branding/Visual */}
            <div className="hidden lg:flex w-1/2 bg-indigo-700 items-center justify-center p-12 text-white relative overflow-hidden">
                <div className="relative z-10 max-w-md">
                    <h1 className="text-5xl font-black mb-6 italic tracking-tighter">UniTime.</h1>
                    <p className="text-xl text-indigo-100 font-medium">
                        Real-time timetable management & smart alerts for students and faculty.
                    </p>
                    <div className="mt-8 flex gap-4">
                        <div className="h-1 w-12 bg-white rounded"></div>
                        <div className="h-1 w-12 bg-indigo-400 rounded"></div>
                        <div className="h-1 w-12 bg-indigo-400 rounded"></div>
                    </div>
                </div>
                {/* Decorative Circles */}
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600 rounded-full opacity-50"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-800 rounded-full opacity-50"></div>
            </div>

            {/* Right Side: Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white">
                <div className="w-full max-w-md">
                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
                        <p className="text-gray-500 mt-2">Sign in to access your current schedule</p>
                    </div>

                    {status && <div className="mb-4 font-medium text-sm text-green-600">{status}</div>}

                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <InputLabel htmlFor="email" value="University Email" className="text-gray-700 font-bold" />
                            <TextInput
                                required
                                id="email"
                                type="email"
                                value={data.email}
                                className="mt-1 block w-full bg-gray-50 border-gray-200 focus:bg-white transition-all duration-200"
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="name@university.edu"
                            />
                            <InputError message={errors.email} className="mt-2" />
                        </div>

                        <div>
                            <div className="flex justify-between items-center">
                                <InputLabel htmlFor="password" value="Password" className="text-gray-700 font-bold" />
                                {/* {canResetPassword && (
                                    <Link href={route('password.request')} className="text-xs text-indigo-600 hover:underline">
                                        Forgot?
                                    </Link>
                                )} */}
                            </div>
                            <TextInput
                                required
                                id="password"
                                type="password"
                                value={data.password}
                                className="mt-1 block w-full bg-gray-50 border-gray-200 focus:bg-white transition-all duration-200"
                                onChange={(e) => setData('password', e.target.value)}
                            />
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        <div className="flex items-center">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="ms-2 text-sm text-gray-600">Keep me logged in</span>
                        </div>

                        <PrimaryButton 
                            className="w-full py-4 flex justify-center text-lg font-bold bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100" 
                            disabled={processing}
                        >
                            {processing ? 'Signing in...' : 'Sign In'}
                        </PrimaryButton>
                    </form>

                    {/* <p className="mt-8 text-center text-sm text-gray-400">
                        Admin issues? Contact <a href="#" className="text-indigo-600 font-medium">Technical Support</a>
                    </p> */}
                </div>
            </div>
        </div>
    );
}