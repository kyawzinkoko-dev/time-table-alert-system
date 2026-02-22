import AdminLayout from "@/Layouts/AdminLayout";
import { Head, router, useForm } from "@inertiajs/react";
import { Clock, Plus, Trash2, Utensils, MapPin, X } from "lucide-react";
import { useEffect, useState } from "react";


// Modal Component defined inside or imported
const CreateScheduleModal = ({
    slot,
    close,
    majorId,
    yearId,
    modules,
    teachers,
}) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        major_id: majorId,
        academic_year_id: yearId,
        module_id: "",
        teacher_id: "",
        day_of_week: slot?.day || "",
        start_time: formatTime(slot?.start),
        end_time: formatTime(slot?.end),
        room: "",
    });

    function formatTime(minutes) {
        if (!minutes) return "00:00:00";
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
    }

    const submit = (e) => {
        e.preventDefault();
        post(route("admin.majors.store"), {
            onSuccess: () => {
                reset();
                close();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-8 shadow-2xl animate-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black text-slate-900 uppercase">
                        Schedule Class
                    </h2>
                    <button
                        onClick={close}
                        className="p-2 hover:bg-slate-100 rounded-full"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    {/* Time Display */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase block">
                                Start
                            </span>
                            <span className="text-sm font-black text-indigo-600">
                                {formatTime(slot?.start).substring(0, 5)}
                            </span>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase block">
                                End
                            </span>
                            <span className="text-sm font-black text-indigo-600">
                                {formatTime(slot?.end).substring(0, 5)}
                            </span>
                        </div>
                    </div>

                    {/* Module Selection */}
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                            Module
                        </label>
                        <select
                            required
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1"
                            value={data.module_id}
                            onChange={(e) =>
                                setData("module_id", e.target.value)
                            }
                        >
                            <option value="">Select Module...</option>
                            {modules?.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.module_code} - {m.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Teacher Selection with Dynamic Error */}
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                            Teacher
                        </label>
                        <select
                            required
                            className={`w-full bg-slate-50 border-2 rounded-2xl p-4 text-sm font-bold mt-1 transition-all ${
                                errors.teacher_id
                                    ? "border-rose-500 ring-1 ring-rose-500"
                                    : "border-slate-100"
                            }`}
                            value={data.teacher_id}
                            onChange={(e) =>
                                setData("teacher_id", e.target.value)
                            }
                        >
                            <option value="">Select Teacher...</option>
                            {teachers?.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.name}
                                </option>
                            ))}
                        </select>
                        {errors.teacher_id && (
                            <p className="text-rose-500 text-[10px] font-black mt-2 ml-2 bg-rose-50 p-2 rounded-lg border border-rose-100">
                                 {errors.teacher_id}
                            </p>
                        )}
                    </div>

                    {/* Room Input */}
                    {/* <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                            Room
                        </label>
                        <input
                            required
                            type="text"
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-bold mt-1"
                            value={data.room}
                            onChange={(e) => setData("room", e.target.value)}
                            placeholder="e.g. Room 101"
                        />
                    </div> */}

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full bg-indigo-600 text-white rounded-2xl p-4 font-black uppercase shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {processing ? "Checking Conflicts..." : "Save Schedule"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default function MajorShow({
    auth,
    academicYears,
    selectedYearId,
    timetable,
    majors,
    major,
    modules,
    teachers,
}) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const scale = 2.6; 
    const startMinutes = 8 * 60 + 30; 
    const totalHeight = (15 * 60 + 30 - startMinutes) * scale;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);

    const getTimeData = (timeStr) => {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    };

    const convertToAmPm = (timeStr) => {
        if (!timeStr) return "";
        let [hours, minutes] = timeStr.split(":").map(Number);
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        return `${hours}:${minutes < 10 ? "0" + minutes : minutes} ${ampm}`;
    };

    const getFixedPeriods = (day) => {
        const daySlots = timetable[day] || [];
        const periods = [
            { start: 8 * 60 + 30, end: 9 * 60 + 30 },
            { start: 9 * 60 + 30, end: 10 * 60 + 30 },
            { start: 10 * 60 + 30, end: 11 * 60 + 30 },
            { start: 11 * 60 + 30, end: 12 * 60 + 30 },
            { start: 12 * 60 + 30, end: 13 * 60 + 30, isBreak: true }, // LUNCH
            { start: 13 * 60 + 30, end: 14 * 60 + 30 },
            { start: 14 * 60 + 30, end: 15 * 60 + 30 },
        ];

        return periods.filter((period) => {
            return !daySlots.some((slot) => {
                const sStart = getTimeData(slot.start_time);
                const sEnd = getTimeData(slot.end_time);
                return sStart < period.end && sEnd > period.start;
            });
        });
    };

    const handleDelete = (id) => {
        if (confirm("Delete this schedule entry?")) {
            router.delete(route("admin.schedules.destroy", id));
        }
    };

    return (
        <AdminLayout auth={auth} majors={majors}>
            <Head title={`${major?.name} | Schedule`} />

            <div className="max-w-[1600px] mx-auto space-y-8 pb-20 px-6">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-8">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">
                            {major?.name}
                        </h1>
                        <p className="text-slate-500 font-bold mt-1 uppercase text-xs tracking-widest">
                            Academic Timetable
                        </p>
                    </div>

                    <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                        {academicYears?.map((year) => (
                            <button
                                key={year.id}
                                onClick={() =>
                                    router.get(
                                        route("admin.majors.show", major.id),
                                        { academic_year_id: year.id },
                                    )
                                }
                                className={`px-6 py-2.5 rounded-xl text-[11px] font-bold uppercase transition-all ${
                                    selectedYearId === year.id
                                        ? "bg-white text-indigo-600 shadow-sm"
                                        : "text-slate-500 hover:text-slate-700"
                                }`}
                            >
                                {year.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* THE GRID */}
                <div className="grid grid-cols-5 gap-8">
                    {days.map((day) => (
                        <div key={day} className="space-y-6">
                            <div className="px-2 border-l-4 border-indigo-500">
                                <span className="text-[14px] font-black text-slate-900 uppercase tracking-widest">
                                    {day}
                                </span>
                            </div>

                            <div
                                className="relative rounded-[2.5rem] bg-slate-50/50 border border-slate-200 shadow-inner overflow-hidden"
                                style={{ height: `${totalHeight}px` }}
                            >
                                {/* 1. FREE SLOTS & LUNCH */}
                                {getFixedPeriods(day).map((gap, idx) => {
                                    const top =
                                        (gap.start - startMinutes) * scale;
                                    const height =
                                        (gap.end - gap.start) * scale;

                                    if (gap.isBreak) {
                                        return (
                                            <div
                                                key={`break-${idx}`}
                                                className="absolute left-2 right-2 flex items-center justify-center border border-slate-200 bg-slate-100/50 rounded-[1.8rem]"
                                                style={{ top, height }}
                                            >
                                                <div className="flex flex-col items-center opacity-40">
                                                    <Utensils
                                                        size={14}
                                                        className="text-slate-400 mb-1"
                                                    />
                                                    <span className="text-[9px] font-black uppercase text-slate-400">
                                                        Lunch
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <button
                                            key={`free-${idx}`}
                                            onClick={() => {
                                                setSelectedSlot({
                                                    day,
                                                    start: gap.start,
                                                    end: gap.end,
                                                });
                                                setIsModalOpen(true);
                                            }}
                                            className="absolute left-2 right-2 group transition-all"
                                            style={{ top, height }}
                                        >
                                            <div className="w-full h-full border-2 border-dashed border-slate-200 rounded-[1.8rem] flex items-center justify-center group-hover:border-indigo-400 group-hover:bg-indigo-50/50 transition-all">
                                                <Plus
                                                    size={16}
                                                    className="text-slate-300 group-hover:text-indigo-600 transition-transform group-hover:scale-110"
                                                />
                                            </div>
                                        </button>
                                    );
                                })}

                                {/* 2. MODULE CARDS WITH TEACHER INFO */}
                                {timetable[day]?.map((slot) => {
                                    const top =
                                        (getTimeData(slot.start_time) -
                                            startMinutes) *
                                        scale;
                                    const height =
                                        (getTimeData(slot.end_time) -
                                            getTimeData(slot.start_time)) *
                                        scale;

                                    return (
                                        <div
                                            key={slot.id}
                                            className="absolute left-2 right-2 z-10 bg-white border border-slate-200 rounded-[1.8rem] p-4 shadow-sm group hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between overflow-hidden"
                                            style={{ top, height }}
                                        >
                                            <div className="absolute -top-4 -right-4 w-12 h-12 bg-indigo-50 rounded-full blur-2xl group-hover:bg-indigo-100 transition-colors" />

                                            <div className="relative">
                                                <button
                                                    onClick={() =>
                                                        handleDelete(slot.id)
                                                    }
                                                    className="absolute -top-1 -right-1 p-1.5 bg-rose-50 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500 hover:text-white"
                                                >
                                                    <Trash2 size={12} />
                                                </button>

                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-[8px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md tracking-tighter">
                                                        {
                                                            slot.module
                                                                ?.module_code
                                                        }
                                                    </span>
                                                    <span className="text-[8px] font-bold text-slate-400 uppercase">
                                                        {convertToAmPm(
                                                            slot.start_time,
                                                        )}
                                                    </span>
                                                </div>

                                                <h4 className="text-[11px] font-black text-slate-800 leading-tight uppercase line-clamp-2">
                                                    {slot.module?.name}
                                                </h4>
                                            </div>

                                            {/* Teacher Details */}
                                            <div className="relative flex items-center gap-2 pt-2 border-t border-slate-50 mt-2">
                                                <div className="h-6 w-6 rounded-full bg-slate-900 flex items-center justify-center shrink-0 border border-white shadow-sm group-hover:bg-indigo-600 transition-colors">
                                                    <span className="text-[8px] font-black text-white uppercase">
                                                        {slot.teacher?.name?.substring(
                                                            0,
                                                            2,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-tighter leading-none">
                                                        Instructor
                                                    </p>
                                                    <p className="text-[9px] font-bold text-slate-700 uppercase truncate">
                                                        {slot.teacher?.name ||
                                                            "Unassigned"}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {isModalOpen && (
                <CreateScheduleModal
                    slot={selectedSlot}
                    close={() => setIsModalOpen(false)}
                    majorId={major.id}
                    yearId={selectedYearId}
                    modules={modules}
                    teachers={teachers}
                />
            )}
        </AdminLayout>
    );
}
