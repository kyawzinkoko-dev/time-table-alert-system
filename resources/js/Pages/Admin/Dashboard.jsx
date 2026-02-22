import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ auth, stats, majors }) {
    return (
        <AdminLayout user={auth.user} majors={majors}>
            <Head title="Admin Dashboard" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <p className="text-sm font-medium text-gray-500">Total Students</p>
                    <p className="text-3xl font-bold">{stats.total_students}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <p className="text-sm font-medium text-gray-500">Total Teachers</p>
                    <p className="text-3xl font-bold">{stats.total_teachers}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <p className="text-sm font-medium text-gray-500">Departments</p>
                    <p className="text-3xl font-bold">{stats.total_majors}</p>
                </div>
            </div>

            <h2 className="text-lg font-bold mb-4">Department Breakdown</h2>
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4">Major Name</th>
                            <th className="p-4">Students</th>
                            <th className="p-4">Faculty</th>
                            <th className="p-4">Modules</th>
                        </tr>
                    </thead>
                    <tbody>
                        {majors.map(major => (
                            <tr key={major.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                                <td className="p-4 font-bold text-indigo-600">{major.name}</td>
                                <td className="p-4">{major.students_count} Students</td>
                                <td className="p-4">{major.teachers_count} Active Teachers</td>
                                <td className="p-4">{major.modules_count} Courses</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}