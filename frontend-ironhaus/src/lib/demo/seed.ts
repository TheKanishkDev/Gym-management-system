import type {
  DemoAttendance,
  DemoExercise,
  DemoExpense,
  DemoGymSettings,
  DemoMember,
  DemoNotification,
  DemoPayment,
  DemoPlan,
  DemoStore,
  DemoTrainer,
  DemoWorkout,
} from "./types";

const demoNames = [
  "Aarav Mehta", "Ananya Iyer", "Kabir Shah", "Diya Reddy", "Vihaan Patel", "Sara Fernandes",
  "Ishaan Verma", "Maya Krishnan", "Nisha Kapoor", "Aditya Nair", "Riya Menon", "Arjun Rao",
  "Kavya Joshi", "Reyansh Gupta", "Tara Mukherjee", "Dev Malhotra", "Aisha Khan", "Neil D'Souza",
  "Saanvi Desai", "Karan Bhat", "Myra Kulkarni", "Rohan Das", "Anika Pillai", "Zoya Ali",
];

export const demoPlans: DemoPlan[] = [
  {
    id: "core",
    name: "CORE",
    badge: "Monthly",
    durationMonths: 1,
    price: 2000,
    effectiveMonthly: "₹2,000 / month",
    tagline: "Flexible full-floor access",
    benefits: [
      "All 5 architectural training zones",
      "Rainfall showers & digital lockers",
      "1-on-1 equipment orientation",
    ],
  },
  {
    id: "pro",
    name: "PRO",
    badge: "Popular",
    durationMonths: 3,
    price: 5400,
    effectiveMonthly: "₹1,800 / month",
    tagline: "₹1,800/mo · Save ₹600",
    benefits: [
      "Everything in Core access",
      "Coach-built 12-week hypertrophy split",
      "Bi-weekly strength & body check-ins",
    ],
  },
  {
    id: "elite",
    name: "ELITE",
    badge: "Unlimited Access",
    durationMonths: 12,
    price: 18000,
    effectiveMonthly: "₹1,500 / month",
    tagline: "₹1,500/mo · Save ₹6,000",
    benefits: [
      "Everything in Pro + priority coaching",
      "Guaranteed Smith bay & class priority",
      "2 complimentary guest passes every month",
    ],
  },
];

export const demoTrainers: DemoTrainer[] = [
  {
    id: "TR-01",
    name: "Rohan Kapoor",
    initials: "RK",
    specialty: "Strength & conditioning",
    experienceYears: 6,
    bio: "Coaches clear movement, steady progress, and training consistency.",
    schedule: "Mon–Sat · 6:00 AM – 2:00 PM",
    assignedMemberIds: [],
  },
  {
    id: "TR-02",
    name: "Meera Nair",
    initials: "MN",
    specialty: "Fat loss & mobility",
    experienceYears: 5,
    bio: "Builds adaptable sessions around movement quality and strength.",
    schedule: "Mon–Sat · 7:00 AM – 3:00 PM",
    assignedMemberIds: [],
  },
  {
    id: "TR-03",
    name: "Arjun Rao",
    initials: "AR",
    specialty: "Olympic lifting & power",
    experienceYears: 7,
    bio: "Helps members develop technique and confidence under the bar.",
    schedule: "Tue–Sun · 4:00 PM – 10:00 PM",
    assignedMemberIds: [],
  },
  {
    id: "TR-04",
    name: "Sara Fernandes",
    initials: "SF",
    specialty: "Conditioning & recovery",
    experienceYears: 4,
    bio: "Balances conditioning work with recovery-aware training.",
    schedule: "Mon–Sat · 5:00 PM – 10:00 PM",
    assignedMemberIds: [],
  },
];

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function shiftDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function buildSeedMembers(): DemoMember[] {
  return demoNames.map((name, index) => {
    const plan = demoPlans[index % demoPlans.length];
    const joinedDate = shiftDays(new Date(), -(45 + index * 19));
    const startDate = dateOnly(joinedDate);
    const expiryDate = shiftDays(new Date(), index % 7 === 1 ? 5 + (index % 4) : index === 22 ? -6 : plan.durationMonths * 30 - (index % 15));
    const trainer = demoTrainers[index % demoTrainers.length];
    const status: DemoMember["status"] =
      index === 4 ? "Paused" : index % 7 === 1 ? "Expiring" : index === 22 ? "Expired" : "Active";
    return {
      id: `MB-${String(1001 + index)}`,
      name,
      initials: initials(name),
      phone: `+91 ${String(9_000_000_000 + index * 13_721).replace(/(\d{5})(\d{5})/, "$1 $2")}`,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@ironhaus.demo`,
      birthDate: `199${index % 10}-0${(index % 8) + 1}-1${index % 9}`,
      gender: index % 2 ? "Female" : "Male",
      address: "Mumbai · demo record",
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
      heightCm: 158 + ((index * 3) % 31),
      weightKg: 54 + ((index * 7) % 37),
      fitnessGoal: ["Build strength", "Build muscle", "Lose fat", "Start from zero"][index % 4],
      medicalNotes: "",
      injuries: "",
      trainerId: trainer.id,
      trainer: trainer.name,
      notes: "Demo profile. Replace with member-provided information.",
      attendanceHistory: [],
    };
  });
}

const demoExercises = (items: [string, number, string, number, string][]): DemoExercise[] =>
  items.map(([name, sets, reps, restSeconds, instructions], index) => ({
    id: `EX-${index + 1}`,
    name,
    sets,
    reps,
    restSeconds,
    instructions,
  }));

const dailyWorkouts: DemoWorkout[] = [
  {
    id: "WO-MON",
    title: "Chest & Triceps",
    category: "Strength",
    day: 1,
    trainerId: "TR-01",
    memberIds: ["MB-1001", "MB-1004", "MB-1005", "MB-1009"],
    exercises: demoExercises([
      ["Smith Bench Press", 4, "10", 90, "Keep the shoulder blades set and lower with control."],
      ["Incline Dumbbell Press", 3, "12", 75, "Use a steady range of motion."],
      ["Cable Fly", 3, "15", 60, "Bring the hands together without rushing."],
      ["Tricep Pushdown", 3, "12", 60, "Keep elbows close to your sides."],
      ["Overhead Extension", 3, "12", 60, "Use a comfortable stretch at the top."],
    ]),
  },
  {
    id: "WO-TUE",
    title: "Back & Biceps",
    category: "Strength",
    day: 2,
    trainerId: "TR-01",
    memberIds: ["MB-1001", "MB-1003", "MB-1009"],
    exercises: demoExercises([
      ["Lat Pulldown", 4, "10", 75, "Pull toward the upper chest with a tall torso."],
      ["Seated Cable Row", 3, "12", 75, "Pause briefly when the handle reaches you."],
      ["Single-arm Dumbbell Row", 3, "10 each", 60, "Keep the back supported and stable."],
      ["Dumbbell Curl", 3, "12", 60, "Avoid swinging through the movement."],
    ]),
  },
  {
    id: "WO-WED",
    title: "Legs & Core",
    category: "Strength",
    day: 3,
    trainerId: "TR-03",
    memberIds: ["MB-1001", "MB-1005", "MB-1003"],
    exercises: demoExercises([
      ["Goblet Squat", 4, "10", 90, "Use a range that keeps the torso controlled."],
      ["Romanian Deadlift", 3, "10", 90, "Hinge at the hips with a neutral back."],
      ["Walking Lunge", 3, "10 each", 75, "Move with balance and control."],
      ["Plank", 3, "40 sec", 45, "Keep a straight line from head to heel."],
    ]),
  },
  {
    id: "WO-THU",
    title: "Shoulders & Mobility",
    category: "Strength",
    day: 4,
    trainerId: "TR-02",
    memberIds: ["MB-1001", "MB-1007", "MB-1002"],
    exercises: demoExercises([
      ["Dumbbell Shoulder Press", 4, "10", 75, "Press overhead without arching the lower back."],
      ["Lateral Raise", 3, "12", 60, "Raise smoothly to a comfortable height."],
      ["Face Pull", 3, "15", 60, "Pull toward the face with elbows high."],
      ["Shoulder Mobility Flow", 2, "8 each", 30, "Move slowly through a pain-free range."],
    ]),
  },
  {
    id: "WO-FRI",
    title: "Arms & Upper Body",
    category: "Strength",
    day: 5,
    trainerId: "TR-01",
    memberIds: ["MB-1001", "MB-1008", "MB-1013"],
    exercises: demoExercises([
      ["Close-grip Bench Press", 3, "10", 75, "Use a grip width that feels comfortable."],
      ["Hammer Curl", 3, "12", 60, "Keep wrists neutral through each repetition."],
      ["Cable Tricep Extension", 3, "12", 60, "Finish each rep without locking forcefully."],
      ["Farmer Carry", 3, "30 sec", 60, "Stay tall through the trunk as you walk."],
    ]),
  },
  {
    id: "WO-SAT",
    title: "Conditioning & Full Body",
    category: "Conditioning",
    day: 6,
    trainerId: "TR-04",
    memberIds: ["MB-1001", "MB-1002", "MB-1004"],
    exercises: demoExercises([
      ["Prowler Sled Push", 4, "25m", 60, "Drive forward with a steady torso angle."],
      ["Kettlebell Deadlift", 3, "12", 60, "Keep the weight close and move with control."],
      ["Step-up", 3, "10 each", 45, "Use a stable step and controlled descent."],
      ["Curved Treadmill Cooldown", 1, "5 min", 0, "Allow breathing and heart rate to settle."],
    ]),
  },
  {
    id: "WO-SUN",
    title: "Recovery Day",
    category: "Recovery",
    day: 0,
    trainerId: "TR-02",
    memberIds: ["MB-1001"],
    exercises: demoExercises([
      ["Easy Walk", 1, "20 min", 0, "Keep it relaxed and comfortable."],
      ["Mobility Flow", 1, "10 min", 0, "Move gently through comfortable ranges."],
    ]),
  },
];

function seedPayments(members: DemoMember[]): DemoPayment[] {
  return members.slice(0, 10).map((member, index) => ({
    id: `TXN-${93842 - index}`,
    memberId: member.id,
    memberName: member.name,
    planName: member.plan,
    amount: member.amount,
    discount: member.discount,
    paidAmount: member.amount - member.discount,
    method: member.paymentMethod,
    status: member.paymentStatus === "Paid" ? "Paid" : "Pending",
    createdAt: new Date(Date.now() - index * 45 * 60_000).toISOString(),
  }));
}

function seedAttendance(members: DemoMember[]): DemoAttendance[] {
  return members.slice(0, 12).map((member, index) => ({
    id: `AT-${index + 1}`,
    memberId: member.id,
    memberName: member.name,
    date: dateOnly(new Date()),
    checkedInAt: new Date(Date.now() - (index * 12 + 120) * 60_000).toISOString(),
    checkedOutAt: index > 3 ? new Date(Date.now() - (index * 12 + 60) * 60_000).toISOString() : null,
    source: index === 2 ? "QR" : "Manual",
  }));
}

const seedExpenses: DemoExpense[] = [
  { id: "EXP-1", title: "Flagship lease · December", category: "Rent", amount: 125000, date: dateOnly(shiftDays(new Date(), -18)), vendor: "Harbor Properties", status: "Recorded" },
  { id: "EXP-2", title: "Coaching team payroll", category: "Salaries", amount: 284000, date: dateOnly(shiftDays(new Date(), -14)), vendor: "Team payroll", status: "Recorded" },
  { id: "EXP-3", title: "Electricity & architectural LED", category: "Utilities", amount: 32480, date: dateOnly(shiftDays(new Date(), -11)), vendor: "Tata Power", status: "Recorded" },
  { id: "EXP-4", title: "Smith bay bearing calibration", category: "Maintenance", amount: 12800, date: dateOnly(shiftDays(new Date(), -7)), vendor: "FitTech Service Co.", status: "Pending" },
  { id: "EXP-5", title: "Walnut oil & floor care supplies", category: "Cleaning", amount: 6400, date: dateOnly(shiftDays(new Date(), -4)), vendor: "FreshWorks", status: "Recorded" },
];

const seedNotifications: DemoNotification[] = [
  { id: "NT-1", title: "Membership expiring soon", detail: "Ananya Iyer · PRO plan expires in 5 days", time: "12 min ago", kind: "Membership", unread: true },
  { id: "NT-2", title: "Payment received", detail: "₹18,000 from Diya Reddy via UPI", time: "34 min ago", kind: "Payment", unread: true },
  { id: "NT-3", title: "Member birthday", detail: "Send your wishes to Nisha Kapoor today", time: "1 hour ago", kind: "Birthday", unread: true },
  { id: "NT-4", title: "Low attendance check-in", detail: "3 members have been inactive for 14 days", time: "Yesterday", kind: "Activity", unread: false },
  { id: "NT-5", title: "Equipment calibration scheduled", detail: "Smith Bay 01–03 torque check queued for Sunday morning", time: "2 days ago", kind: "Activity", unread: false },
];

export const defaultSettings: DemoGymSettings = {
  gymName: "IRONHAUS",
  city: "Mumbai",
  address: "Lower Parel Design District, Mumbai",
  phone: "+91 98200 11223",
  email: "concierge@ironhaus.demo",
  openingHours: "Open 5:30 AM – 10:00 PM",
  currency: "INR",
  timezone: "Asia/Kolkata",
  accentHex: "#e0c28c",
  allowQrCheckIn: true,
  reminderDaysBeforeExpiry: 7,
  autoFreezePolicyDays: 30,
  receiptFooterNote: "Demo receipt · format and tax details configurable per club.",
};

export function createDemoStore(): DemoStore {
  const members = buildSeedMembers();
  const trainers = demoTrainers.map((trainer) => ({
    ...trainer,
    assignedMemberIds: members.filter((member) => member.trainerId === trainer.id).map((member) => member.id),
  }));

  return {
    version: 2,
    members: members.map((member) => ({ ...member, attendanceHistory: [new Date().toISOString()] })),
    trainers,
    plans: demoPlans.map((plan) => ({ ...plan, benefits: [...plan.benefits] })),
    payments: seedPayments(members),
    attendance: seedAttendance(members),
    workouts: dailyWorkouts.map((workout) => ({
      ...workout,
      memberIds: [...workout.memberIds],
      exercises: workout.exercises.map((exercise) => ({ ...exercise })),
    })),
    progress: members.slice(0, 8).map((member, index) => ({
      id: `PR-${index + 1}`,
      memberId: member.id,
      date: dateOnly(shiftDays(new Date(), -index * 8)),
      weightKg: member.weightKg ?? 70,
      note: "Weekly check-in · demo record",
    })),
    diets: members.slice(0, 8).map((member, index) => ({
      memberId: member.id,
      name: index % 2 ? "Balanced vegetarian" : "Balanced performance",
      calories: 1950 + index * 45,
      proteinGrams: 115 + index * 6,
      carbsGrams: 220 + index * 5,
      fatsGrams: 64 + index * 2,
      meals: [
        { time: "7:30 AM", name: "Breakfast", description: "Oats, Greek yogurt, berries, and roasted almonds" },
        { time: "1:00 PM", name: "Lunch", description: "Steamed rice, seasonal greens, and grilled paneer or chicken" },
        { time: "5:30 PM", name: "Pre-workout", description: "Banana, black coffee, and 5g micronized creatine" },
        { time: "8:30 PM", name: "Dinner", description: "Balanced protein bowl with sautéed vegetables and olive oil" },
      ],
    })),
    expenses: seedExpenses.map((e) => ({ ...e })),
    notifications: seedNotifications.map((n) => ({ ...n })),
    settings: { ...defaultSettings },
    completedSets: {},
    completedWorkoutDates: {
      "MB-1001": [
        dateOnly(shiftDays(new Date(), -1)),
        dateOnly(shiftDays(new Date(), -2)),
        dateOnly(shiftDays(new Date(), -3)),
      ],
    },
  };
}
