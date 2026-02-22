<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{User, Major, AcademicYear};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function index(Request $request)
{
    $filters = $request->only(['search', 'major', 'year']);

    $students = User::where('role', 'student')
        ->with(['major', 'academicYear'])
        ->when($filters['search'] ?? null, function ($query, $search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('roll_no','like',"%{$search}%");
            });
        })
        ->when($filters['major'] ?? null, function ($query, $major) {
            $query->where('major_id', $major);
        })
        ->when($filters['year'] ?? null, function ($query, $year) {
            $query->where('academic_year_id', $year);
        })
        ->latest()
        ->paginate(10)
        ->withQueryString();

    // Stats for the Top Cards
    $yearCounts = AcademicYear::withCount(['students'])->get();

    return Inertia::render('Admin/Students/Index', [
        'students' => $students,
        'filters' => $filters,
        'yearCounts' => $yearCounts,
        'majors' => Major::all(),
        'academicYears' => AcademicYear::all(),
    ]);
}
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'major_id' => 'required|exists:majors,id',
            'academic_year_id' => 'required|exists:academic_years,id',
            'roll_no'=>'required|unique:users,roll_no'
        ]);

        // Automatically assign role and default password
        $validated['role'] = 'student';
        $validated['password'] = Hash::make('password123');

        User::create($validated);

        return back()->with('success', 'Student created with default password.');
    }

    public function update(Request $request, User $student)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $student->id,
            'major_id' => 'required|exists:majors,id',
            'academic_year_id' => 'required|exists:academic_years,id',
        ]);

        $student->update($validated);

        return back()->with('success', 'Student updated.');
    }

    public function destroy(User $student)
    {
        $student->delete();
        return back()->with('success', 'Student deleted.');
    }
}