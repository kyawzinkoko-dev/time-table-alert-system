<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{Major, User, Module, Schedule};
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $majorsStats = Major::withCount([
            'students', // Uses students() relationship
            'modules',  // Uses modules() relationship
            'teachers', // Uses teachers() relationship (This will now show 16)
        ])->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_students' => User::where('role', 'student')->count(),
                'total_teachers' => User::where('role', 'teacher')->count(),
                'total_majors' => Major::count(),
            ],
            'majors' => $majorsStats
        ]);
    }
}
