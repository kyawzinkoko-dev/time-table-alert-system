<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    protected $guarded = ['id'];

    /**
     * Every User (Teacher or Student) belongs to a Department (Major).
     */
    public function major()
    {
        return $this->belongsTo(Major::class);
    }

    /**
     * Only Students belong to an Academic Year.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'academic_year_id');
    }

    /**
     * RELATIONSHIP FOR TEACHERS:
     * A Teacher 'has many' classes they are responsible for.
     */
    public function teachingSchedules()
    {
        return $this->hasMany(Schedule::class, 'teacher_id');
    }

    /**
     * RELATIONSHIP FOR STUDENTS:
     * This is a 'Through' relationship. A student's schedule is determined
     * by their Major and Academic Year.
     */
    public function studentSchedules()
    {
        return Schedule::where('major_id', $this->major_id)
            ->where('academic_year_id', $this->academic_year_id)
            ->with(['module', 'teacher'])
            ->get();
    }
}
