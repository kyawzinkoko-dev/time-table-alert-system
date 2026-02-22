<?php

    namespace App\Http\Controllers;

    use App\Models\Schedule;
    use Illuminate\Http\Request;
    use Inertia\Inertia;
    use Carbon\Carbon;

    class ScheduleController extends Controller
    {
        public function index(Request $request)
        {
            $user = $request->user();

            // Fetch weekly schedule for the student
            $schedules = Schedule::with(['module', 'teacher'])
                ->where('major_id', $user->major_id)
                ->where('year', $user->year)
                ->orderByRaw("FIELD(day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')")
                ->orderBy('start_time')
                ->get();

            return Inertia::render('Student/Dashboard', [
                'schedules' => $schedules
            ]);
        }

        public function checkAlerts(Request $request)
        {
            $user = $request->user();

            // Use Carbon to get exactly 10 minutes from now, zeroing out seconds
            $targetTime = now()->addMinutes(10)->setSecond(0)->format('H:i:00');
            $today = now()->format('l');

            // Eager load both module AND teacher to avoid extra queries
            $upcoming = Schedule::with(['module', 'teacher'])
                ->where('day_of_week', $today)
                ->where('start_time', $targetTime)
                ->where('major_id', $user->major_id)
                ->where('year', $user->year)
                ->first();

            if ($upcoming) {
                return response()->json([
                    'should_alert' => true,
                    'id' => $upcoming->id,
                    // Format: "CS-2001 Database Fundamentals with Dr. Win Naing"
                    'message' => "{$upcoming->module->module_code} {$upcoming->module->name} with {$upcoming->teacher->name}",
                    'module_code' => $upcoming->module->module_code,
                    'module_name' => $upcoming->module->name,
                    'teacher_name' => $upcoming->teacher->name,
                    'room' => $upcoming->room
                ]);
            }

            return response()->json(['should_alert' => false]);
        }
    }
