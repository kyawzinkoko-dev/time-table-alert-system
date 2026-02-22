<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\MajorController;
use App\Http\Controllers\Admin\ModuleController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\ScheduleController as AdminScheduleController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\StudentController;
use App\Models\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Auth/Login', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});


Route::middleware(['auth'])->group(function () {
    //Route::get('/dashboard', [ScheduleController::class, 'index'])->name('dashboard');
    // Route::get('/internal/check-alerts', [ScheduleController::class, 'checkAlerts'])
    //     ->name('alerts.check');

    Route::middleware(['auth', 'role:student'])
        ->prefix('student')
        ->name('student.')
        ->group(function () {
            Route::get('/dashboard', [App\Http\Controllers\Student\StudentDashboardController::class, 'index'])->name('dashboard');
        });

    Route::middleware(['auth', 'role:teacher'])
        ->prefix('teacher')
        ->name('teacher.')
        ->group(function () {
            Route::get('/dashboard', [App\Http\Controllers\Teacher\TeacherDashboardController::class, 'index'])->name('dashboard');
            Route::get('/schedule', [App\Http\Controllers\Teacher\TeacherDashboardController::class, 'mySchedule'])->name('schedule');
        });

    //admin
    Route::middleware(['auth', 'role:admin'])
        ->prefix('admin')
        ->name('admin.')
        ->group(function () {

            // Main Dashboard
            Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::resource('users', UserController::class);
        // CRUDs
        Route::resource('students', StudentController::class);
            Route::resource('majors', MajorController::class);
            Route::resource('modules', ModuleController::class);
            Route::resource('schedules', AdminScheduleController::class);

            // Custom route for your Sidebar counts
            //Route::get('/stats/majors', [DashboardController::class, 'majorStats'])->name('stats.majors');
        });

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    });
// Route::middleware('auth')->group(function () {
   
//     Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
// });

require __DIR__.'/auth.php';
