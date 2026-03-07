<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{Module, Major, AcademicYear};
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModuleController extends Controller
{
    public function index(Request $request)
    {
        $majorId = $request->query('major_id');

        $modules = Module::with(['major', 'academicYear']) 
            ->when($majorId, function ($query) use ($majorId) {
                $query->where('major_id', $majorId);
            })
            ->latest()
            ->get();
        return Inertia::render('Admin/Modules/Index', [
            'modules' => $modules,
            'majors' => Major::all(),
            'academicYears' => AcademicYear::all(), 
            'filters' => ['major_id' => $majorId]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'module_code' => 'required|string|unique:modules,module_code',
            'type' => 'required|in:major,minor',
            'major_id' => 'required|exists:majors,id',
            'academic_year_id' => 'required|exists:academic_years,id'
        ]);

        // This will now include 'type' in the mass-assignment
        Module::create($validated);

        return back()->with('success', 'Module added to curriculum.');
    }

    public function destroy(Module $module)
    {
        $module->delete();
        return back()->with('success', 'Module deleted successfully.');
    }
}