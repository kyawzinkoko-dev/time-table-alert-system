<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Schedule extends Model
{
   protected $guarded = ['id'];
    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    public function teacher()
    {
       
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function major()
    {
        return $this->belongsTo(Major::class);
    }
    public function academicYear(){
        return $this->belongsTo(AcademicYear::class);
    }
}
