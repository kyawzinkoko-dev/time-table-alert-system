<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class StudentDashboardController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        // Get schedules matching student's major and academic year
        $fullSchedule = Schedule::where('major_id', $user->major_id)
            ->where('academic_year_id', $user->academic_year_id)
            ->with([
                'module:id,name,module_code,type',
                'teacher:id,name',
                'academicYear:id,name'
            ])
            ->get();
        return Inertia::render('Student/Dashboard', [
            'fullSchedule' => $fullSchedule,
            'majorName' => $user->major?->name ?? 'N/A',
            'academicYear' => $user->academicYear?->name ?? 'N/A',
        ]);
    }
}