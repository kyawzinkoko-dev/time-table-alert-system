<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\{User, Major, Module, Schedule, AcademicYear};
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Setup Academic Years
        $years = collect(['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Honor 1',"Honour 2"])
            ->map(fn($name) => AcademicYear::create([
                'name' => $name,
                'code' => Str::slug($name, '')
            ]));

        $majorNames = collect(['Computer Science', 'Law', 'International Relation', 'History', 'Astrology']);

        $majorNames->each(function ($name) use ($years) {
            $major = Major::create(['name' => $name]);
            $emailPrefix = $this->generatePrefix($name);

            // 2. Teachers
            $teachers = collect();
            for ($i = 1; $i <= 15; $i++) {
                $teachers->push(User::create([
                    'name' => "Prof. " . $this->getThematicName($emailPrefix) . " $i",
                    'email' => "{$emailPrefix}.teacher{$i}@uni.edu",
                    'password' => Hash::make('password'),
                    'role' => 'teacher',
                    'major_id' => $major->id,
                ]));
            }

            // 3. Students
            for ($i = 1; $i <= 50; $i++) {
                $rollNo = strtoupper($emailPrefix) . '-' . str_pad($i, 3, '0', STR_PAD_LEFT);
                User::create([
                    'name' => "Student {$emailPrefix} " . ($i + 100),
                    'email' => "{$emailPrefix}.student{$i}@uni.edu",
                    'password' => Hash::make('password'),
                    'role' => 'student',
                    'roll_no' => $rollNo,
                    'major_id' => $major->id,
                    'academic_year_id' => $years->random()->id,
                     
                ]);
            }

            // 4. Modules - Fixed Naming
            $years->each(function ($year) use ($major, $emailPrefix, $teachers) {
                for ($m = 1; $m <= 10; $m++) {
                    Module::create([
                        'module_code' => strtoupper($emailPrefix) . "-" . (1000 + ($year->id * 10) + $m),
                        'name' => $this->getModuleTopic($m, $emailPrefix),
                        'major_id' => $major->id,
                        'academic_year_id' => $year->id,
                        'teacher_id' =>$teachers->random()->id,
                    ]);
                }
            });

            
            $days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

            $allPossibleSlots = [];
            for ($hour = 8.5; $hour < 15.5; $hour++) {
                
                if ($hour == 12.5) {
                    continue;
                }

                $startHour = floor($hour);
                $startMin = ($hour - $startHour) * 60;

                $endHour = floor($hour + 1);
                $endMin = (($hour + 1) - $endHour) * 60;

                $start = str_pad($startHour, 2, '0', STR_PAD_LEFT) . ':' . str_pad($startMin, 2, '0', STR_PAD_LEFT) . ':00';
                $end = str_pad($endHour, 2, '0', STR_PAD_LEFT) . ':' . str_pad($endMin, 2, '0', STR_PAD_LEFT) . ':00';

                $allPossibleSlots[] = [$start, $end];
            }

            foreach ($days as $day) {
                $years->each(function ($year) use ($day, $allPossibleSlots, $teachers, $major) {
                    $modulesForThisYear = Module::where('major_id', $major->id)
                        ->where('academic_year_id', $year->id)
                        ->get();

                    if ($modulesForThisYear->isNotEmpty()) {
                        foreach ($allPossibleSlots as $slot) {
                            Schedule::create([
                                'module_id' => $modulesForThisYear->random()->id,
                                'teacher_id' => $teachers->random()->id,
                                'major_id' => $major->id,
                                'academic_year_id' => $year->id,
                                'day_of_week' => $day,
                                'start_time' => $slot[0],
                                'end_time' => $slot[1],
                               // 'room' => "RM-" . rand(100, 300),
                            ]);
                        }
                    }
                });
            }
        });

        // 6. Admin
        User::create([
            'name' => 'System Admin',
            'email' => 'admin@uni.edu',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);
    }

    private function generatePrefix($name)
    {
        $words = explode(' ', $name);
        return count($words) > 1
            ? strtolower(substr($words[0], 0, 1) . substr($words[1], 0, 1))
            : strtolower(substr($name, 0, 3));
    }

    private function getThematicName($prefix)
    {
        $names = ['cs' => 'Turing', 'la' => 'Ginsburg', 'ir' => 'Kissinger', 'hi' => 'Zinn', 'ast' => 'Sagan'];
        return $names[$prefix] ?? Str::random(5);
    }

    private function getModuleTopic($num, $prefix)
    {
        $topics = [
            'cs' => ['Data Structures', 'Web Development', 'Neural Networks', 'Cybersecurity', 'Database Systems', 'Cloud Computing', 'Artificial Intelligence', 'Software Engineering', 'Algorithms', 'UI/UX Design'],
            'la' => ['Criminal Law', 'Civil Rights', 'Contract Theory', 'Legal Ethics', 'Constitutional Law', 'Corporate Law', 'Family Law', 'Property Law', 'Torts', 'Evidence'],
            'ir' => ['Global Diplomacy', 'Political Economy', 'War Studies', 'Human Rights', 'United Nations', 'Trade Policy', 'Geopolitics', 'Foreign Policy', 'Security Studies', 'International Law']
        ];
        return $topics[$prefix][$num - 1] ?? 'Advanced Topic ' . $num;
    }
}
