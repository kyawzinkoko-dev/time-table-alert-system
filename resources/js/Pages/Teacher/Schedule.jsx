import React, { useState, useEffect, useMemo, useRef } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import {
    Clock,
    Calendar,
    CheckCircle,
    Play,
    FastForward,
    AlertCircle,
    GraduationCap,
    Volume2, // Added for audio initialization
} from "lucide-react";

export default function Schedule({ auth, fullSchedule }) {
    // --- 1. STATE & REFS ---
    const [now, setNow] = useState(new Date());
    const hasPlayedRef = useRef(null);
    const audioRef = useRef(new Audio("/alarm.wav"));

    // --- 2. HIGH ACCURACY TIMER (Fixes the 30s gap/drift) ---
    useEffect(() => {
        const tick = () => {
            const currentTime = new Date();
            setNow(currentTime);

            // Syncs the next update to exactly the start of the next minute
            const delay = (60 - currentTime.getSeconds()) * 1000;
            return setTimeout(tick, delay);
        };

        const timerId = tick();
        return () => clearTimeout(timerId);
    }, []);

    // --- 3. DATA NORMALIZATION ---
    const allData = useMemo(() => fullSchedule[""] || [], [fullSchedule]);

    const groupedSchedule = useMemo(() => {
        return allData.reduce((acc, item) => {
            const day = item.day_of_week;
            if (!acc[day]) acc[day] = [];
            acc[day].push(item);
            return acc;
        }, {});
    }, [allData]);

    // --- 4. TIME UTILITIES ---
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

    // --- 5. GRID SCALING ---
    const { startMinutes, totalHeight, scale } = useMemo(() => {
        if (allData.length === 0)
            return { startMinutes: 480, totalHeight: 500, scale: 2.5 };

        const allStarts = allData.map((d) => getMins(d.start_time));
        const allEnds = allData.map((d) => getMins(d.end_time));
        const minMins = Math.min(...allStarts) - 30;
        const maxMins = Math.max(...allEnds) + 30;

        return {
            startMinutes: minMins,
            scale: 3.2,
            totalHeight: (maxMins - minMins) * 3.2,
        };
    }, [allData]);

    // --- 6. STATS & ALERT LOGIC ---
    const stats = useMemo(() => {
        const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
        const todayClasses = groupedSchedule[dayName] || [];
        const currentMins = now.getHours() * 60 + now.getMinutes();

        const finished = todayClasses
            .filter((c) => getMins(c.end_time) < currentMins)
            .sort((a, b) => getMins(a.end_time) - getMins(b.end_time));
        const upcoming = todayClasses
            .filter((c) => getMins(c.start_time) > currentMins)
            .sort((a, b) => getMins(a.start_time) - getMins(b.start_time));
        const ongoing = todayClasses.find(
            (c) =>
                getMins(c.start_time) <= currentMins &&
                getMins(c.end_time) >= currentMins,
        );

        const nextClass = upcoming[0];
        const minsUntil = nextClass
            ? getMins(nextClass.start_time) - currentMins
            : 0;
        const alert = nextClass && minsUntil <= 10;

        return {
            ongoing,
            completed: finished[finished.length - 1],
            next: nextClass,
            alert,
            minsUntil,
        };
    }, [now, groupedSchedule]);
const playTestSound = () => {
    // Reset sound to start if it's already playing
    audioRef.current.currentTime = 0;

    audioRef.current
        .play()
        .then(() => {
            // Play for exactly 5 seconds then stop
            setTimeout(() => {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }, 5000);
        })
        .catch((e) => {
            console.log(
                "Interaction required: Click the page to enable audio.",
            );
        });
};
   useEffect(() => {
       // Trigger at exactly 5 minutes remaining
       if (stats.alert && stats.minsUntil === 5) {
           if (hasPlayedRef.current !== stats.next.id) {
               playAlarmWithLimit();
               hasPlayedRef.current = stats.next.id;
           }
       }

       // Reset if we move away from the 5-minute mark or class starts
       if (!stats.alert || stats.minsUntil !== 5) {
           hasPlayedRef.current = null;
       }
   }, [stats.alert, stats.minsUntil, stats.next]);
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Teacher Schedule" />

            <div className="max-w-[1600px] mx-auto space-y-10 pb-20 px-4 sm:px-6">
                {/* --- HEADER --- */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm gap-4">
                    <div className="flex items-center gap-6">
                        <div className="h-16 w-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-slate-200 shrink-0">
                            <GraduationCap size={32} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl md:text-4xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">
                                    {auth.user.name}
                                </h1>
                                <button
                                  onClick={playTestSound}
                                    className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                                    title="Test alert sound (5 seconds)"


                                >
                                    <Volume2 size={20} />
                                </button>
                            </div>
                            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-3 flex items-center gap-2">
                                <Calendar size={14} />
                                {now.toLocaleDateString("en-US", {
                                    weekday: "long",
                                    month: "long",
                                    day: "numeric",
                                })}
                            </p>
                        </div>
                    </div>

                    {stats.alert && (
                        <div className="bg-rose-600 text-white px-8 py-4 rounded-[2rem] shadow-xl shadow-rose-100 flex items-center gap-4 animate-bounce">
                            <AlertCircle size={24} strokeWidth={3} />
                            <div>
                                <p className="text-[10px] font-black uppercase opacity-70">
                                    Starts in {stats.minsUntil} mins
                                </p>
                                <p className="text-sm font-black uppercase">
                                    {stats.next.module.name}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* --- STATUS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Previous */}
                    <div className="bg-white border-2 border-slate-50 p-8 rounded-[2.5rem] opacity-50 grayscale transition-all hover:grayscale-0">
                        <span className="text-[10px] font-black text-emerald-600 uppercase flex items-center gap-2 mb-4 tracking-[0.1em]">
                            <CheckCircle size={16} /> Previous
                        </span>
                        {stats.completed ? (
                            <div className="overflow-hidden">
                                <h3 className="text-xl font-black text-slate-800 uppercase truncate">
                                    {stats.completed.module.name}
                                </h3>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase">
                                    {formatTime12(stats.completed.end_time)}{" "}
                                    finished
                                </p>
                            </div>
                        ) : (
                            <p className="text-xs italic text-slate-300 font-bold uppercase">
                                No history today
                            </p>
                        )}
                    </div>

                    {/* Active */}
                    <div className="bg-indigo-600 p-8 rounded-[3rem] text-white shadow-2xl shadow-indigo-100 relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 opacity-10">
                            <Play size={100} />
                        </div>
                        <span className="text-[10px] font-black text-indigo-200 uppercase flex items-center gap-2 mb-4 tracking-[0.1em] relative z-10">
                            <div className="h-2 w-2 bg-indigo-300 rounded-full animate-ping" />{" "}
                            Ongoing Now
                        </span>
                        {stats.ongoing ? (
                            <div className="relative z-10">
                                <h3 className="text-2xl font-black uppercase tracking-tight line-clamp-1">
                                    {stats.ongoing.module.name}
                                </h3>
                                <p className="text-sm font-bold text-indigo-100 mt-2">
                                    {formatTime12(stats.ongoing.start_time)} -{" "}
                                    {formatTime12(stats.ongoing.end_time)}
                                </p>
                            </div>
                        ) : (
                            <p className="text-xl font-black text-indigo-300 uppercase italic">
                                Free Period
                            </p>
                        )}
                    </div>

                    {/* Next */}
                    <div className="bg-white border-2 border-slate-50 p-8 rounded-[2.5rem]">
                        <span className="text-[10px] font-black text-indigo-600 uppercase flex items-center gap-2 mb-4 tracking-[0.1em]">
                            <FastForward size={16} /> Up Next
                        </span>
                        {stats.next ? (
                            <div className="overflow-hidden">
                                <h3 className="text-xl font-black text-slate-800 uppercase truncate">
                                    {stats.next.module.name}
                                </h3>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase">
                                    Starts at{" "}
                                    {formatTime12(stats.next.start_time)}
                                </p>
                            </div>
                        ) : (
                            <p className="text-xs italic text-slate-300 font-bold uppercase">
                                All caught up
                            </p>
                        )}
                    </div>
                </div>

                {/* --- TIMETABLE GRID --- */}
                <div className="bg-white p-8 md:p-12 rounded-[4rem] border border-slate-200 shadow-sm overflow-x-auto">
                    <div className="grid grid-cols-5 gap-6 md:gap-10 min-w-[1200px]">
                        {days.map((day) => (
                            <div key={day} className="flex flex-col">
                                <div
                                    className={`mb-8 px-6 py-4 rounded-2xl text-center border-b-4 transition-all ${now.toLocaleDateString("en-US", { weekday: "long" }) === day ? "bg-indigo-600 border-indigo-800 text-white shadow-lg shadow-indigo-100" : "bg-slate-50 border-slate-200 text-slate-400"}`}
                                >
                                    <span className="text-[13px] font-black uppercase tracking-[0.2em]">
                                        {day}
                                    </span>
                                </div>

                                <div
                                    className="relative rounded-[3rem] bg-slate-50/40 border border-slate-100 shadow-inner overflow-hidden"
                                    style={{ height: `${totalHeight}px` }}
                                >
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

                                        return (
                                            <div
                                                key={slot.id}
                                                className={`absolute left-3 right-3 z-10 rounded-[2.2rem] p-6 border transition-all flex flex-col justify-between overflow-hidden shadow-sm group ${
                                                    isCurrent
                                                        ? "bg-slate-900 border-slate-900 text-white scale-[1.03] z-20 shadow-2xl"
                                                        : "bg-white border-slate-200 text-slate-800 hover:border-indigo-500 hover:shadow-md"
                                                }`}
                                                style={{ top, height }}
                                            >
                                                <div className="flex justify-between items-center gap-2">
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <Clock
                                                            size={12}
                                                            className={
                                                                isCurrent
                                                                    ? "text-indigo-400"
                                                                    : "text-slate-300"
                                                            }
                                                        />
                                                        <span
                                                            className={`text-[10px] font-bold uppercase ${isCurrent ? "text-indigo-200" : "text-slate-400"}`}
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
                                                </div>

                                                <div className="flex-1 flex-col flex items-start justify-normal py-4 overflow-hidden">
                                                    <h4
                                                        className={`text-[13px] font-black uppercase leading-tight break-words line-clamp-4 ${isCurrent ? "text-white" : "text-slate-900"}`}
                                                    >
                                                        {slot.module.name}
                                                    </h4>
                                                </div>

                                                <div
                                                    className={`pt-3 border-t shrink-0 ${isCurrent ? "border-white/10" : "border-slate-50"}`}
                                                >
                                                    <p
                                                        className={`text-[9px] font-black uppercase tracking-widest ${isCurrent ? "text-indigo-300" : "text-slate-500"}`}
                                                    >
                                                        {
                                                            slot.academic_year
                                                                .name
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
