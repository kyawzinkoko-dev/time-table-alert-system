<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{Schedule, Module, User, Major, AcademicYear};
use Illuminate\Http\Request;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Schedules/Index', [
            'schedules' => Schedule::with(['module', 'teacher', 'major', 'academicYear'])->get(),
            'modules' => Module::all(),
            'teachers' => User::where('role', 'teacher')->get(),
            'majors' => Major::all(),
            'academicYears' => AcademicYear::all(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'module_id' => 'required|exists:modules,id',
            'teacher_id' => 'required|exists:users,id',
            'major_id' => 'required|exists:majors,id',
            'academic_year_id' => 'required|exists:academic_years,id',
            'day_of_week' => 'required|string',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'room' => 'required|string',
        ]);

        // SENIOR CHECK: Is the teacher or room busy?
        $conflict = Schedule::where('day_of_week', $validated['day_of_week'])
            ->where(function ($query) use ($validated) {
                $query->where(function ($q) use ($validated) {
                    $q->where('room', $validated['room'])
                        ->orWhere('teacher_id', $validated['teacher_id']);
                });
            })
            ->where(function ($query) use ($validated) {
                // Check if the time overlaps
                $query->whereBetween('start_time', [$validated['start_time'], $validated['end_time']])
                    ->orWhereBetween('end_time', [$validated['start_time'], $validated['end_time']]);
            })->exists();

        if ($conflict) {
            return back()->withErrors(['conflict' => 'Schedule Conflict: Teacher or Room is already booked for this time.']);
        }

        Schedule::create($validated);
        return back()->with('success', 'Class scheduled successfully.');
    }

    public function destroy(Schedule $schedule)
    {
        $schedule->delete();
        return back()->with('success', 'Slot removed.');
    }
}