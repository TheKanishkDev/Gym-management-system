import type { DemoAttendance, DemoExercise, DemoMember, DemoPayment, DemoPlan, DemoStore, DemoTrainer, DemoWorkout } from "./types";

const demoNames = [
  "Aarav Mehta", "Ananya Iyer", "Kabir Shah", "Diya Reddy", "Vihaan Patel", "Sara Fernandes",
  "Ishaan Verma", "Maya Krishnan", "Nisha Kapoor", "Aditya Nair", "Riya Menon", "Arjun Rao",
  "Kavya Joshi", "Reyansh Gupta", "Tara Mukherjee", "Dev Malhotra", "Aisha Khan", "Neil D'Souza",
  "Saanvi Desai", "Karan Bhat", "Myra Kulkarni", "Rohan Das", "Anika Pillai", "Zoya Ali",
];

export const demoPlans: DemoPlan[] = [
  { id: "monthly", name: "Monthly", durationMonths: 1, price: 1500, benefits: ["Gym access", "Member orientation"] },
  { id: "quarterly", name: "3 Months", durationMonths: 3, price: 4000, benefits: ["Gym access", "Fitness review"] },
  { id: "half-yearly", name: "6 Months", durationMonths: 6, price: 7000, benefits: ["Gym access", "Progress check-ins"] },
  { id: "yearly", name: "Yearly", durationMonths: 12, price: 12000, benefits: ["Gym access", "Regular progress reviews"] },
];

export const demoTrainers: DemoTrainer[] = [
  { id: "TR-01", name: "Rohan Kapoor", initials: "RK", specialty: "Strength & conditioning", experienceYears: 6, bio: "Coaches clear movement, steady progress, and training consistency.", schedule: "Mon–Sat · 6:00 AM–2:00 PM", assignedMemberIds: [] },
  { id: "TR-02", name: "Meera Nair", initials: "MN", specialty: "Functional fitness", experienceYears: 5, bio: "Builds adaptable sessions around movement quality and strength.", schedule: "Mon–Fri · 7:00 AM–3:00 PM", assignedMemberIds: [] },
  { id: "TR-03", name: "Arjun Rao", initials: "AR", specialty: "Olympic lifting & mobility", experienceYears: 7, bio: "Helps members develop technique and confidence under the bar.", schedule: "Tue–Sun · 2:00 PM–10:00 PM", assignedMemberIds: [] },
  { id: "TR-04", name: "Sana Fernandes", initials: "SF", specialty: "Conditioning & recovery", experienceYears: 4, bio: "Balances conditioning work with recovery-aware training.", schedule: "Mon–Sat · 10:00 AM–6:00 PM", assignedMemberIds: [] },
];

function dateOnly(date: Date): string { return date.toISOString().slice(0, 10); }
function shiftDays(date: Date, days: number): Date { const next = new Date(date); next.setDate(next.getDate() + days); return next; }
function initials(name: string): string { return name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase(); }

const seedMembers: DemoMember[] = demoNames.map((name, index) => {
  const plan = demoPlans[index % demoPlans.length];
  const joinedDate = shiftDays(new Date(), -(45 + index * 19));
  const startDate = dateOnly(joinedDate);
  const expiryDate = shiftDays(joinedDate, plan.durationMonths * 30);
  const trainer = demoTrainers[index % demoTrainers.length];
  const status: DemoMember["status"] = index === 4 ? "Paused" : index % 7 === 1 ? "Expiring" : index === 22 ? "Expired" : "Active";
  return {
    id: `MB-${String(1001 + index)}`,
    name,
    initials: initials(name),
    phone: `+91 ${String(9_000_000_000 + index * 13_721).replace(/(\d{5})(\d{5})/, "$1 $2")}`,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@example.demo`,
    birthDate: `199${index % 10}-0${(index % 8) + 1}-1${index % 9}`,
    gender: index % 2 ? "Female" : "Male",
    address: "Member address · demo record",
    emergencyContact: `+91 ${String(8_800_000_000 + index * 19_337)}`,
    joined: startDate,
    status,
    planId: plan.id,
    plan: `${plan.name} · ${plan.durationMonths} ${plan.durationMonths === 1 ? "month" : "months"}`,
    startDate,
    expiry: dateOnly(expiryDate),
    amount: plan.price,
    discount: index % 5 === 0 ? 200 : 0,
    paymentStatus: index % 8 === 1 ? "Due" : "Paid",
    paymentMethod: (["UPI", "Cash", "Card"] as const)[index % 3],
    heightCm: 158 + (index * 3) % 31,
    weightKg: 54 + (index * 7) % 37,
    fitnessGoal: ["Build strength", "Improve fitness", "Weight management", "Build consistency"][index % 4],
    medicalNotes: "",
    injuries: "",
    trainerId: trainer.id,
    trainer: trainer.name,
    notes: "Demo profile. Replace with member-provided information.",
    attendanceHistory: [],
  };
});

for (const trainer of demoTrainers) trainer.assignedMemberIds = seedMembers.filter((member) => member.trainerId === trainer.id).map((member) => member.id);

const demoExercises = (items: [string, number, string, number, string][]): DemoExercise[] => items.map(([name, sets, reps, restSeconds, instructions], index) => ({ id: `EX-${index + 1}`, name, sets, reps, restSeconds, instructions }));

const dailyWorkouts: DemoWorkout[] = [
  { id: "WO-MON", title: "Chest & Triceps", category: "Strength", day: 1, trainerId: "TR-01", memberIds: ["MB-1001", "MB-1004"], exercises: demoExercises([["Bench Press", 4, "10", 90, "Keep the shoulder blades set and lower with control."], ["Incline Dumbbell Press", 3, "12", 75, "Use a steady range of motion."], ["Cable Fly", 3, "15", 60, "Bring the hands together without rushing."], ["Tricep Pushdown", 3, "12", 60, "Keep elbows close to your sides."], ["Overhead Extension", 3, "12", 60, "Use a comfortable stretch at the top."]]) },
  { id: "WO-TUE", title: "Back & Biceps", category: "Strength", day: 2, trainerId: "TR-01", memberIds: ["MB-1001", "MB-1003"], exercises: demoExercises([["Lat Pulldown", 4, "10", 75, "Pull toward the upper chest with a tall torso."], ["Seated Cable Row", 3, "12", 75, "Pause briefly when the handle reaches you."], ["Single-arm Dumbbell Row", 3, "10 each", 60, "Keep the back supported and stable."], ["Dumbbell Curl", 3, "12", 60, "Avoid swinging through the movement."]]) },
  { id: "WO-WED", title: "Legs & Core", category: "Strength", day: 3, trainerId: "TR-03", memberIds: ["MB-1001", "MB-1005"], exercises: demoExercises([["Goblet Squat", 4, "10", 90, "Use a range that keeps the torso controlled."], ["Romanian Deadlift", 3, "10", 90, "Hinge at the hips with a neutral back."], ["Walking Lunge", 3, "10 each", 75, "Move with balance and control."], ["Plank", 3, "40 sec", 45, "Keep a straight line from head to heel."]]) },
  { id: "WO-THU", title: "Shoulders & Mobility", category: "Strength", day: 4, trainerId: "TR-02", memberIds: ["MB-1001", "MB-1007"], exercises: demoExercises([["Dumbbell Shoulder Press", 4, "10", 75, "Press overhead without arching the lower back."], ["Lateral Raise", 3, "12", 60, "Raise smoothly to a comfortable height."], ["Face Pull", 3, "15", 60, "Pull toward the face with elbows high."], ["Shoulder Mobility Flow", 2, "8 each", 30, "Move slowly through a pain-free range."]]) },
  { id: "WO-FRI", title: "Arms & Upper Body", category: "Strength", day: 5, trainerId: "TR-04", memberIds: ["MB-1001", "MB-1008"], exercises: demoExercises([["Close-grip Bench Press", 3, "10", 75, "Use a grip width that feels comfortable."], ["Hammer Curl", 3, "12", 60, "Keep wrists neutral through each repetition."], ["Cable Tricep Extension", 3, "12", 60, "Finish each rep without locking forcefully."], ["Farmer Carry", 3, "30 sec", 60, "Walk tall with even, controlled steps."]]) },
  { id: "WO-SAT", title: "Conditioning & Full Body", category: "Conditioning", day: 6, trainerId: "TR-04", memberIds: ["MB-1001", "MB-1002"], exercises: demoExercises([["Rowing Intervals", 4, "1 min", 60, "Choose a pace you can repeat consistently."], ["Kettlebell Deadlift", 3, "12", 60, "Keep the weight close and move with control."], ["Step-up", 3, "10 each", 45, "Use a stable step and controlled descent."], ["Cooldown Walk", 1, "5 min", 0, "Allow breathing and heart rate to settle."]]) },
  { id: "WO-SUN", title: "Recovery Day", category: "Recovery", day: 0, trainerId: "TR-02", memberIds: ["MB-1001"], exercises: demoExercises([["Easy Walk", 1, "20 min", 0, "Keep it relaxed and comfortable."], ["Mobility Flow", 1, "10 min", 0, "Move gently through comfortable ranges."]]) },
];

function seedPayments(): DemoPayment[] {
  return seedMembers.slice(0, 8).map((member, index) => ({ id: `TXN-${93842 - index}`, memberId: member.id, memberName: member.name, planName: member.plan, amount: member.amount, discount: member.discount, paidAmount: member.amount - member.discount, method: member.paymentMethod, status: member.paymentStatus === "Paid" ? "Paid" : "Pending", createdAt: new Date(Date.now() - index * 45 * 60_000).toISOString() }));
}

function seedAttendance(): DemoAttendance[] {
  return seedMembers.slice(0, 12).map((member, index) => ({ id: `AT-${index + 1}`, memberId: member.id, memberName: member.name, date: dateOnly(new Date()), checkedInAt: new Date(Date.now() - (index * 12 + 120) * 60_000).toISOString(), checkedOutAt: index > 3 ? new Date(Date.now() - (index * 12 + 60) * 60_000).toISOString() : null, source: index === 2 ? "QR" : "Manual" }));
}

export function createDemoStore(): DemoStore {
  return {
    version: 1,
    members: seedMembers.map((member) => ({ ...member, attendanceHistory: [new Date().toISOString()] })),
    trainers: demoTrainers.map((trainer) => ({ ...trainer, assignedMemberIds: [...trainer.assignedMemberIds] })),
    plans: demoPlans.map((plan) => ({ ...plan, benefits: [...plan.benefits] })),
    payments: seedPayments(),
    attendance: seedAttendance(),
    workouts: dailyWorkouts.map((workout) => ({ ...workout, memberIds: [...workout.memberIds], exercises: workout.exercises.map((exercise) => ({ ...exercise })) })),
    progress: seedMembers.slice(0, 8).map((member, index) => ({ id: `PR-${index + 1}`, memberId: member.id, date: dateOnly(shiftDays(new Date(), -index * 8)), weightKg: member.weightKg ?? 70, note: "Weekly check-in · demo record" })),
    diets: seedMembers.slice(0, 8).map((member, index) => ({ memberId: member.id, name: index % 2 ? "Balanced vegetarian" : "Balanced performance", calories: 1900 + index * 45, proteinGrams: 115 + index * 4, meals: [{ time: "7:30 AM", name: "Breakfast", description: "Oats, curd, fruit and nuts" }, { time: "1:00 PM", name: "Lunch", description: "Dal, rice, seasonal vegetables and paneer or chicken" }, { time: "5:00 PM", name: "Pre-workout", description: "Fruit and a light snack" }, { time: "8:30 PM", name: "Dinner", description: "A balanced meal with vegetables and a protein source" }] })),
    completedSets: {},
    completedWorkoutDates: {},
  };
}

