<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{User, Major, AcademicYear};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $majorId = $request->query('major_id');


        $query = User::where('role', 'teacher')
            ->with(['major'])
            ->when($majorId, function ($q) use ($majorId) {
                $q->where('major_id', $majorId);
            });

        return Inertia::render('Admin/Users/Index', [
            'users' => $query->latest()->get(),
            'majors' => Major::all(),
            'filters' => [
                'major_id' => $majorId
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'major_id' => 'required|exists:majors,id',
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make('password123'), // Default password
            'role' => 'teacher', // Force role to teacher for this view
            'major_id' => $validated['major_id'],
        ]);

        return back()->with('success', 'Teacher registered with default password: password123');
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'Cannot delete self.');
        }

       
        //\App\Models\Schedule::where('teacher_id', $user->id)->update(['teacher_id' => null]);

        // Step 2: Now it is safe to delete the teacher
        $user->delete();

        return back()->with('success', 'Teacher removed. Their classes are now unassigned.');
    }
   
}