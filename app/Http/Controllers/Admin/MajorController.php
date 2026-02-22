<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Major;
use App\Models\Module;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MajorController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Majors/Index', [
            'majors' => Major::withCount(['students', 'modules'])->get()
        ]);
    }

    public function show(Request $request, Major $major)
    {
        $academicYears = AcademicYear::orderBy('id', 'asc')->get();
        $yearId = $request->query('academic_year_id', $academicYears->first()?->id);

        // 1. Existing Timetable Data
        $schedules = Schedule::where('major_id', $major->id)
            ->where('academic_year_id', $yearId)
            ->with(['module', 'teacher'])
            ->get()
            ->groupBy('day_of_week');


        $availableModules = Module::where('major_id', $major->id)
            ->where('academic_year_id', $yearId)
            ->with('teacher') // <--- ADD THIS so the teacher name is available
            ->get();
        $teachers = $major->teachers()
            ->where('role', 'teacher')
            ->get();

        return Inertia::render('Admin/Majors/Show', [
            'majors' => Major::all(),
            'major' => $major,
            'academicYears' => $academicYears,
            'selectedYearId' => (int)$yearId,
            'timetable' => $schedules,
            'modules' => $availableModules, // Pass this to the Modal
            'teachers' => $teachers,         // Pass this to the Modal
            'stats' => [
                'teachers' => $major->teachers()->count(),
                'students' => $major->students()->where('academic_year_id', $yearId)->count(),
            ]
        ]);
    }
    public function store(Request $request)
    {
        $validated = $request->validate([
            'major_id' => 'required|exists:majors,id',
            'academic_year_id' => 'required|exists:academic_years,id',
            'module_id' => 'required|exists:modules,id',
            'teacher_id' => 'required|exists:users,id',
            'day_of_week' => 'required|string',
            'start_time' => 'required',
            'end_time' => 'required',

        ]);

        // 1. ADVANCED TEACHER CONFLICT CHECK
        // We fetch the first conflict to provide a detailed error message
        $teacherConflict = Schedule::where('teacher_id', $validated['teacher_id'])
            ->where('day_of_week', $validated['day_of_week'])
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->with(['academicYear', 'module'])
            ->first();

        if ($teacherConflict) {
            return back()->withErrors([
                'teacher_id' => sprintf(
                    "Teacher Conflict: Already teaching '%s' for %s at this time.",
                    $teacherConflict->module->name,
                    $teacherConflict->academicYear->name
                )
            ]);
        }

        // 2. SECURE CREATION
        try {
            // DB Transaction ensures data integrity
            DB::transaction(function () use ($validated) {
                Schedule::create($validated);
            });

            return back()->with('success', 'Class scheduled successfully.');
        } catch (\Exception $e) {
            // Log the error if necessary: \Log::error($e->getMessage());
            return back()->withErrors([
                'teacher_id' => 'An unexpected error occurred while saving the schedule.'
            ]);
        }
    }

    public function destroy(Major $major)
    {
        $major->delete();
        return back()->with('success', 'Major deleted.');
    }
}
