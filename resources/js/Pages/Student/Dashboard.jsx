import React, { useState, useEffect, useMemo, useRef } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import {
    Clock,
    Calendar,
    CheckCircle,
    Play,
    FastForward,
    GraduationCap,
    MapPin,
    BellRing,
    User,
    Utensils,
    Volume2,
    Fullscreen,
} from "lucide-react";

export default function Dashboard({
    auth,
    fullSchedule,
    majorName,
    academicYear,
}) {
    const [now, setNow] = useState(new Date());
    const hasPlayedRef = useRef(null); 
    const audioRef = useRef(new Audio("/alarm.wav")); 
    console.log(fullSchedule)
    useEffect(() => {
    
        const tick = () => {
            const currentTime = new Date();
            setNow(currentTime);

            // Calculate delay to the start of the next minute
            const delay = (60 - currentTime.getSeconds()) * 1000;
            return setTimeout(tick, delay);
        };

        const timerId = tick();
        return () => clearTimeout(timerId);
    }, []);

    // 1. DATA NORMALIZATION
    const allData = useMemo(() => {
        if (!fullSchedule) return [];
        return Array.isArray(fullSchedule)
            ? fullSchedule
            : Object.values(fullSchedule).flat();
    }, [fullSchedule]);

    const groupedSchedule = useMemo(() => {
        return allData.reduce((acc, item) => {
            const day = item.day_of_week;
            if (!acc[day]) acc[day] = [];
            acc[day].push(item);
            return acc;
        }, {});
    }, [allData]);

    // 2. TIME UTILITIES
    const getMins = (timeStr) => {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    };
  
    const formatTime12 = (timeStr) => {
        if (!timeStr) return "";
        let [h, m] = timeStr.split(":").map(Number);
        const ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return `${h}:${m.toString().padStart(2, "0")} ${ampm}`;
    };

    // 3. TIGHT SCALING (Scale 2.5 for 1-hour blocks)
    const { startMinutes, totalHeight, scale } = useMemo(() => {
        if (allData.length === 0)
            return { startMinutes: 480, totalHeight: 600, scale: 2.5 };
        const allStarts = allData.map((d) => getMins(d.start_time));
        const allEnds = allData.map((d) => getMins(d.end_time));
        const minMins = Math.min(...allStarts);
        const maxMins = Math.max(...allEnds);
        return {
            startMinutes: minMins,
            scale: 2.5,
            totalHeight: (maxMins - minMins) * 2.5,
        };
    }, [allData]);

    // 4. STATS LOGIC (Completed, Ongoing, Upcoming)
    const stats = useMemo(() => {
        const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
        const todayClasses = groupedSchedule[dayName] || [];
        const currentMins = now.getHours() * 60 + now.getMinutes();

        const finished = todayClasses
            .filter((c) => getMins(c.end_time) < currentMins)
            .sort((a, b) => getMins(a.end_time) - getMins(b.end_time));
        const ongoing = todayClasses.find(
            (c) =>
                getMins(c.start_time) <= currentMins &&
                getMins(c.end_time) >= currentMins,
        );
        const upcoming = todayClasses
            .filter((c) => getMins(c.start_time) > currentMins)
            .sort((a, b) => getMins(a.start_time) - getMins(b.start_time));

        const nextClass = upcoming[0];
        const isAlerting =
            nextClass &&
            getMins(nextClass.start_time) - currentMins <= 10 &&
            getMins(nextClass.start_time) - currentMins >= 0;

        return {
            ongoing,
            completed: finished[finished.length - 1],
            next: nextClass,
            isAlerting,
            minsUntil: nextClass
                ? getMins(nextClass.start_time) - currentMins
                : 0,
        };
    }, [now, groupedSchedule]);

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

      useEffect(() => {
          if (stats.isAlerting && stats.minsUntil === 3) {
              if (hasPlayedRef.current !== stats.next.id) {
                  audioRef.current
                      .play()
                      .catch((e) =>
                          console.log(
                              "User must interact with page first to enable audio.",
                          ),
                      );
                  hasPlayedRef.current = stats.next.id;
              }
          }

          if (!stats.isAlerting) {
              hasPlayedRef.current = null;
          }
      }, [stats.isAlerting, stats.minsUntil, stats.next]);

    const testAlert = () => {
        audioRef.current
            .play()
            .then(() => {
                setTimeout(() => {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                }, 10000); // Stop after 5 seconds
            })
            .catch((e) =>
                alert(
                    "Please click anywhere on the page first to enable audio.",
                ),
            );
    };
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Student Dashboard" />

            <div className="max-w-[1600px] mx-auto space-y-8 pb-20 px-6 mt-8">
                <div
                    className={`flex flex-col lg:flex-row justify-between items-stretch rounded-[3rem] border transition-all duration-500 overflow-hidden shadow-sm ${
                        stats.isAlerting
                            ? "bg-indigo-600 border-indigo-400 text-white shadow-indigo-200 shadow-2xl"
                            : "bg-white border-slate-200 text-slate-900"
                    }`}
                >
                    <div className="flex items-center gap-8 p-8 flex-1">
                        <div
                            className={`h-16 w-16 rounded-2xl flex items-center justify-center shadow-2xl shrink-0 ${
                                stats.isAlerting
                                    ? "bg-white text-indigo-600"
                                    : "bg-slate-900 text-white"
                            }`}
                        >
                            {stats.isAlerting ? (
                                <BellRing
                                    className="animate-bounce"
                                    size={32}
                                />
                            ) : (
                                <GraduationCap size={32} />
                            )}
                        </div>

                        <div className="space-y-1">
                            {/* Student Name and Roll No */}
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-black uppercase italic tracking-tighter leading-none">
                                    {auth.user.name}
                                    <span className="ml-3 text-sm not-italic opacity-50 font-bold tracking-normal">
                                        [{auth.user.roll_no || "N/A"}]
                                    </span>
                                </h1>
                                {/* Test Audio Button */}
                                <button
                                    onClick={testAlert}
                                    className={`p-2 rounded-xl transition-all ${
                                        stats.isAlerting
                                            ? "hover:bg-white/10 text-white"
                                            : "hover:bg-slate-100 text-indigo-600"
                                    }`}
                                    title="Test Alert Sound"
                                >
                                    <Volume2 size={20} />
                                </button>
                            </div>

                            {/* Major Name */}
                            <p
                                className={`text-sm font-bold uppercase tracking-tight ${stats.isAlerting ? "text-indigo-100" : "text-slate-500"}`}
                            >
                                {majorName}
                            </p>

                            {/* Academic Year and Date */}
                            <div className="flex gap-4 items-center font-bold uppercase text-[10px] tracking-widest pt-1">
                                <span
                                    className={
                                        stats.isAlerting
                                            ? "text-indigo-200"
                                            : "text-indigo-600"
                                    }
                                >
                                    {academicYear}
                                </span>
                                <span
                                    className={
                                        stats.isAlerting
                                            ? "text-white/60"
                                            : "text-slate-400"
                                    }
                                >
                                    {now.toLocaleDateString("en-US", {
                                        weekday: "long",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </span>
                            </div>
                        </div>
                    </div>

                    {stats.isAlerting && (
                        <div className="bg-white/10 backdrop-blur-md p-8 flex flex-col justify-center border-l border-white/20 min-w-[300px]">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-1 text-indigo-100">
                                Starts in {stats.minsUntil} Mins
                            </p>
                            <p className="text-xl font-black uppercase">
                                {stats.next.module.name}
                            </p>
                        </div>
                    )}
                </div>

                {/* --- QUICK STATUS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm">
                        <span className="text-[9px] font-black text-emerald-600 uppercase flex items-center gap-2 mb-3 tracking-widest">
                            <CheckCircle size={14} /> Last Attended
                        </span>
                        {stats.completed ? (
                            <h3 className="text-sm font-black text-slate-800 uppercase truncate">
                                {stats.completed.module.name}
                            </h3>
                        ) : (
                            <p className="text-[10px] font-bold text-slate-300 italic uppercase">
                                No classes finished yet
                            </p>
                        )}
                    </div>
                    <div className="bg-slate-900 p-6 rounded-[2rem] text-white shadow-xl">
                        <span className="text-[9px] font-black text-indigo-400 uppercase flex items-center gap-2 mb-3 tracking-widest">
                            <div className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-ping" />{" "}
                            Current Session
                        </span>
                        {stats.ongoing ? (
                            <h3 className="text-sm font-black uppercase truncate">
                                {stats.ongoing.module.name}
                            </h3>
                        ) : (
                            <h3 className="text-sm font-black text-slate-600 uppercase italic">
                                No Active Session
                            </h3>
                        )}
                    </div>
                    <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm">
                        <span className="text-[9px] font-black text-indigo-600 uppercase flex items-center gap-2 mb-3 tracking-widest">
                            <FastForward size={14} /> Up Next
                        </span>
                        {stats.next ? (
                            <h3 className="text-sm font-black text-slate-800 uppercase truncate">
                                {stats.next.module.name}
                            </h3>
                        ) : (
                            <p className="text-[10px] font-bold text-slate-300 italic uppercase">
                                Day Finished
                            </p>
                        )}
                    </div>
                </div>

                {/* --- TIMETABLE GRID (Compact 2.5 Scale) --- */}
                <div className="grid grid-cols-5 gap-6">
                    {days.map((day) => (
                        <div key={day} className="space-y-4">
                            <div
                                className={`px-2 border-l-4 ${now.toLocaleDateString("en-US", { weekday: "long" }) === day ? "border-indigo-600" : "border-slate-200"}`}
                            >
                                <span
                                    className={`text-xs font-black uppercase tracking-widest ${now.toLocaleDateString("en-US", { weekday: "long" }) === day ? "text-slate-900" : "text-slate-400"}`}
                                >
                                    {day}
                                </span>
                            </div>

                            <div
                                className="relative rounded-[2rem] bg-slate-50/50 border border-slate-200 overflow-hidden shadow-inner"
                                style={{ height: `${totalHeight}px` }}
                            >
                                {/* LUNCH BREAK */}
                                <div
                                    className="absolute left-1 right-1 flex items-center justify-center border border-slate-200 bg-slate-100/60 rounded-2xl z-0"
                                    style={{
                                        top: `${(750 - startMinutes) * scale}px`,
                                        height: `${60 * scale}px`,
                                    }}
                                >
                                    <div className="flex items-center gap-2 opacity-30 text-slate-400">
                                        <Utensils size={12} />
                                        <span className="text-[8px] font-black uppercase">
                                            Lunch
                                        </span>
                                    </div>
                                </div>

                                {groupedSchedule[day]?.map((slot) => {
                                    const top =
                                        (getMins(slot.start_time) -
                                            startMinutes) *
                                        scale;
                                    const height =
                                        (getMins(slot.end_time) -
                                            getMins(slot.start_time)) *
                                        scale;
                                    const isCurrent =
                                        stats.ongoing?.id === slot.id;
                                    const isMajor =
                                        slot.module?.type === "major";

                                    return (
                                        <div
                                            key={slot.id}
                                            className={`absolute left-1 right-1 z-10 border rounded-2xl p-3 shadow-sm transition-all flex flex-col group ${
                                                isCurrent
                                                    ? "bg-indigo-600 border-indigo-400 text-white shadow-lg scale-[1.02]"
                                                    : "bg-white border-slate-200 text-slate-800"
                                            }`}
                                            style={{ top, height }}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex gap-1">
                                                    {/* Module Code Badge */}
                                                    <span
                                                        className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                                                            isCurrent
                                                                ? "bg-white/20 text-white"
                                                                : isMajor
                                                                  ? "bg-indigo-50 text-indigo-600"
                                                                  : "bg-slate-100 text-slate-500"
                                                        }`}
                                                    >
                                                        {
                                                            slot.module
                                                                ?.module_code
                                                        }
                                                    </span>

                                                    {/* NEW: Module Type Badge */}
                                                    <span
                                                        className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter border ${
                                                            isCurrent
                                                                ? "border-white/30 text-white bg-white/10"
                                                                : isMajor
                                                                  ? "border-indigo-100 bg-white text-indigo-400"
                                                                  : "border-slate-200 bg-white text-slate-400"
                                                        }`}
                                                    >
                                                        {slot.module?.type}
                                                    </span>
                                                </div>
                                                <span
                                                    className={`text-[7px] font-bold ${isCurrent ? "text-indigo-100" : "text-slate-400"}`}
                                                >
                                                    {formatTime12(
                                                        slot.start_time,
                                                    )}{" "}
                                                    -{" "}
                                                    {formatTime12(
                                                        slot.end_time,
                                                    )}
                                                </span>
                                            </div>

                                            <h4 className="text-[10px] font-black leading-tight uppercase line-clamp-1 mb-1">
                                                {slot.module?.name}
                                            </h4>

                                            <div
                                                className={`flex items-center justify-between mt-auto pt-1.5 border-t ${isCurrent ? "border-white/10" : "border-slate-50"}`}
                                            >
                                                <div className="flex items-center gap-1.5 truncate">
                                                    <div
                                                        className={`h-4 w-4 rounded-full flex items-center justify-center text-[6px] font-bold shrink-0 ${isCurrent ? "bg-white text-indigo-600" : "bg-slate-900 text-white"}`}
                                                    >
                                                        {slot.teacher?.name
                                                            ?.substring(0, 2)
                                                            .toUpperCase()}
                                                    </div>
                                                    <span className="text-[8px] font-bold truncate opacity-80 uppercase">
                                                        {slot.teacher?.name}
                                                    </span>
                                                </div>
                                                {/* <div className="flex items-center gap-0.5 shrink-0 ml-2">
                                                    <MapPin
                                                        size={8}
                                                        className="opacity-50"
                                                    />
                                                    <span className="text-[7px] font-black">
                                                        4B
                                                    </span>
                                                </div> */}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
