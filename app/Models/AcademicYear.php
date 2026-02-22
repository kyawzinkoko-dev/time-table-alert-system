<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicYear extends Model
{
    public function students(){
        return $this->hasMany(User::class, 'academic_year_id')->where('role', 'student');
    }
}
