<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    protected $guarded = ['id'];
    public function major(){
        return $this->belongsTo(Major::class,'major_id');
    }
    public function academicYear(){
        return $this->belongsTo(AcademicYear::class);
    }
    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
