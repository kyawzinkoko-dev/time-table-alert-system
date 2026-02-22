<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\{User, AcademicYear, Schedule};
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class TeacherDashboardController extends Controller
{
    public function index()
    {
        $teacher = Auth::user();

        // 1. Stats: Counts students per year specifically for this teacher's major
        $stats = AcademicYear::withCount(['students' => function ($query) use ($teacher) {
            $query->where('major_id', $teacher->major_id);
        }])->get();

        // 2. Students: Fetch ALL students for this major (No pagination for better client-side filtering)
        $students = User::where('role', 'student')
            ->where('major_id', $teacher->major_id)
            ->with('academicYear')
            ->orderBy('name')
            ->get(); // Changed from paginate to get

        return Inertia::render('Teacher/Dashboard', [
            'majorName' => $teacher->major?->name ?? 'N/A',
            'stats' => $stats,
            'students' => $students, // Now a simple array/collection
            'academicYears' => AcademicYear::all(),
        ]);
    }

    public function mySchedule()
    {
        $teacher = Auth::user();

        // Fetch all schedules for this teacher, ordered by time
        $schedule = Schedule::where('teacher_id', $teacher->id)
            ->with([
                'module:id,name,module_code',
                'major:id,name',
                'academicYear:id,name'
            ])
            ->orderBy('start_time')
            ->get()
            // Group by day for easier frontend processing
            ->groupBy(fn($item) => ucfirst(strtolower($item->day)));
        //dd($schedule);
        return Inertia::render('Teacher/Schedule', [
            'fullSchedule' => $schedule,
            // Send server time to sync with client
            'serverTime' => Carbon::now()->toTimeString(),
        ]);
    }
}