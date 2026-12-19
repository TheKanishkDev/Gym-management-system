"use client";

import { useState, type FormEvent } from "react";
import type { DemoExercise, DemoWorkout } from "@/lib/demo/types";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const CATEGORIES = [
  "Strength",
  "Chest & Triceps",
  "Back & Biceps",
  "Legs",
  "Shoulders",
  "Full Body",
  "Conditioning",
  "Recovery",
];

const inputCls =
  "w-full bg-[#08090b] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-bone focus:outline-none focus:border-gold";

const emptyExercise = (): DemoExercise => ({
  id: `EX-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: "",
  sets: 3,
  reps: "10",
  restSeconds: 60,
  instructions: "",
});

export function WorkoutBuilder({
  trainerId,
  scopeAll = false,
}: {
  trainerId: string;
  scopeAll?: boolean;
}) {
  const data = useDemoData();
  const { showToast } = useBrand();

  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(String(new Date().getDay()));
  const [category, setCategory] = useState("Strength");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [exercises, setExercises] = useState<DemoExercise[]>([emptyExercise()]);

  const assignableMembers = scopeAll
    ? data.members
    : data.members.filter((m) => m.trainerId === trainerId);
  const visibleWorkouts = scopeAll
    ? data.workouts
    : data.workouts.filter((w) => w.trainerId === trainerId);

  const setExercise = (id: string, changes: Partial<DemoExercise>) =>
    setExercises((cur) => cur.map((ex) => (ex.id === id ? { ...ex, ...changes } : ex)));

  const resetForm = () => {
    setEditing(null);
    setTitle("");
    setDay(String(new Date().getDay()));
    setCategory("Strength");
    setMemberIds([]);
    setExercises([emptyExercise()]);
  };

  const startEdit = (workout: DemoWorkout) => {
    setEditing(workout.id);
    setTitle(workout.title);
    setDay(String(workout.day));
    setCategory(workout.category);
    setMemberIds(workout.memberIds);
    setExercises(workout.exercises.map((ex) => ({ ...ex })));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const clean = exercises.filter((ex) => ex.name.trim());
    if (!clean.length) {
      showToast("Add at least one named exercise");
      return;
    }
    const payload = {
      title: title.trim(),
      category,
      day: Number(day),
      trainerId,
      memberIds,
      exercises: clean.map((ex) => ({ ...ex, name: ex.name.trim() })),
    };
    if (editing) {
      data.updateWorkout(editing, payload);
      showToast("Workout plan updated");
    } else {
      data.addWorkout(payload);
      showToast("Workout plan created & assigned");
    }
    resetForm();
  };

  const toggleMember = (id: string) => {
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">Plan Builder</div>
            <h2 className="text-lg font-medium mt-0.5">
              {editing ? "Edit workout plan" : "Create workout plan"}
            </h2>
          </div>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-[10px] uppercase text-mist hover:text-bone cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-[10px] font-mono uppercase text-mist">
            Plan Name
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Upper Body Power"
              className={inputCls}
            />
          </label>
          <label className="grid gap-1.5 text-[10px] font-mono uppercase text-mist">
            Training Day
            <select value={day} onChange={(e) => setDay(e.target.value)} className={inputCls}>
              {DAYS.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-[10px] font-mono uppercase text-mist sm:col-span-2">
            Muscle Group / Category
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <div className="font-mono text-[10px] uppercase text-mist mb-2">
            Assign Members ({memberIds.length} selected)
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl bg-[#08090b] border border-white/10">
            {assignableMembers.map((m) => {
              const on = memberIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMember(m.id)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] cursor-pointer transition-colors ${
                    on
                      ? "bg-gold text-obsidian font-medium"
                      : "border border-white/15 text-mist hover:text-bone"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-bone">Exercises</h3>
            <button
              type="button"
              onClick={() => setExercises((cur) => [...cur, emptyExercise()])}
              className="rounded-xl border border-gold/30 px-3 py-1.5 font-mono text-[10px] uppercase text-gold hover:bg-gold/10 cursor-pointer"
            >
              + Add Exercise
            </button>
          </div>
          {exercises.map((ex, index) => (
            <div key={ex.id} className="rounded-xl bg-[#08090b] border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase text-mist">Exercise {index + 1}</span>
                {exercises.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setExercises((cur) => cur.filter((x) => x.id !== ex.id))}
                    className="font-mono text-[9px] uppercase text-red-300 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-4">
                <input
                  required
                  placeholder="Exercise name"
                  value={ex.name}
                  onChange={(e) => setExercise(ex.id, { name: e.target.value })}
                  className={`${inputCls} sm:col-span-2`}
                />
                <input
                  required
                  type="number"
                  min={1}
                  max={20}
                  value={ex.sets}
                  onChange={(e) => setExercise(ex.id, { sets: Number(e.target.value) })}
                  placeholder="Sets"
                  className={inputCls}
                />
                <input
                  required
                  value={ex.reps}
                  onChange={(e) => setExercise(ex.id, { reps: e.target.value })}
                  placeholder="Reps"
                  className={inputCls}
                />
                <input
                  type="number"
                  min={0}
                  max={900}
                  value={ex.restSeconds}
                  onChange={(e) => setExercise(ex.id, { restSeconds: Number(e.target.value) })}
                  placeholder="Rest (s)"
                  className={inputCls}
                />
                <input
                  value={ex.instructions}
                  onChange={(e) => setExercise(ex.id, { instructions: e.target.value })}
                  placeholder="Technique cues / notes"
                  className={`${inputCls} sm:col-span-3`}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="w-full btn-gold rounded-xl py-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] cursor-pointer"
        >
          {editing ? "Save Workout Plan" : "Create & Assign Plan"}
        </button>
      </form>

      <div className="grid content-start gap-4">
        {visibleWorkouts.map((w) => (
          <article key={w.id} className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold">
                  {DAYS[w.day]} · {w.category}
                </div>
                <h3 className="text-lg font-medium mt-0.5">{w.title}</h3>
                <p className="text-[11px] text-mist mt-1">
                  {w.memberIds
                    .map((id) => data.members.find((m) => m.id === id)?.name)
                    .filter(Boolean)
                    .join(", ") || "No members assigned"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startEdit(w)}
                className="rounded-lg border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase text-bone hover:border-gold cursor-pointer"
              >
                Edit
              </button>
            </div>
            <div className="mt-4 divide-y divide-white/10 text-xs">
              {w.exercises.map((ex) => (
                <div key={ex.id} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-bone/90">{ex.name}</span>
                  <span className="font-mono text-[10px] text-mist">
                    {ex.sets} × {ex.reps} · {ex.restSeconds}s
                  </span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
