<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RoleManager
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next,string $role): Response
    {
        // if($request->user()->role != $role)
        //     {
        //     return redirect()->route('dashboard')->with('error', 'Unauthorized access');
        //     }
        // return $next($request);
       // dd('here');
        if(!Auth::check()){
            return redirect()->route('login');
        }
        //dd('here');
        $userRole = $request->user()->role;
        if ($userRole !== $role) {
            return $this->redirectBasedOnRole($userRole);
        }

        return $next($request);

    }

    protected function redirectBasedOnRole(string $role)
    {
        $route = match ($role) {
            'admin' => 'admin.dashboard',
            'teaher' => 'teacher.dashboard',
            'student'=>'student.dashboard',
            default=>'login'
            //
        };
        return redirect()->route($route)->with('error', 'Unauthorized access');
    }
}
