export type DemoRole = "admin" | "receptionist" | "trainer" | "member";
export type DemoPlanId = "core" | "pro" | "elite";
export type DemoPaymentMethod = "Cash" | "UPI" | "Card";

export type DemoSession = {
  kind: "demo";
  userId: string;
  email: string;
  name: string;
  role: DemoRole;
  trainerId?: string;
  memberId?: string;
};

export type DemoPlan = {
  id: DemoPlanId;
  name: string;
  badge?: string;
  durationMonths: number;
  price: number;
  effectiveMonthly: string;
  tagline: string;
  benefits: string[];
};

export type DemoMember = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  birthDate: string;
  gender: string;
  address: string;
  emergencyContact: string;
  joined: string;
  status: "Active" | "Expiring" | "Paused" | "Expired";
  planId: DemoPlanId;
  plan: string;
  startDate: string;
  expiry: string;
  amount: number;
  discount: number;
  paymentStatus: "Paid" | "Due" | "Partial";
  paymentMethod: DemoPaymentMethod;
  heightCm: number | null;
  weightKg: number | null;
  fitnessGoal: string;
  medicalNotes: string;
  injuries: string;
  trainerId: string;
  trainer: string;
  notes: string;
  attendanceHistory: string[];
};

export type DemoTrainer = {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  experienceYears: number;
  bio: string;
  schedule: string;
  assignedMemberIds: string[];
};

export type DemoPayment = {
  id: string;
  memberId: string;
  memberName: string;
  planName: string;
  amount: number;
  discount: number;
  paidAmount: number;
  method: DemoPaymentMethod;
  status: "Paid" | "Pending" | "Refunded";
  createdAt: string;
};

export type DemoAttendance = {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  checkedInAt: string;
  checkedOutAt: string | null;
  source: "Manual" | "QR";
};

export type DemoExercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string;
};

export type DemoWorkout = {
  id: string;
  title: string;
  category: string;
  day: number;
  trainerId: string;
  memberIds: string[];
  exercises: DemoExercise[];
};

export type DemoProgress = {
  id: string;
  memberId: string;
  date: string;
  weightKg: number;
  note: string;
};

export type DemoDietPlan = {
  memberId: string;
  name: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  meals: { time: string; name: string; description: string }[];
};

export type DemoExpenseCategory =
  | "Rent"
  | "Salaries"
  | "Utilities"
  | "Equipment"
  | "Maintenance"
  | "Cleaning"
  | "Other";

export type DemoExpense = {
  id: string;
  title: string;
  category: DemoExpenseCategory;
  vendor: string;
  amount: number;
  date: string;
  status: "Recorded" | "Pending";
};

export type DemoNotification = {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: "Payment" | "Membership" | "Birthday" | "Activity";
  unread: boolean;
};

export type DemoGymSettings = {
  gymName: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  currency: string;
  timezone: string;
  accentHex: string;
  allowQrCheckIn: boolean;
  reminderDaysBeforeExpiry: number;
  autoFreezePolicyDays: number;
  receiptFooterNote: string;
};

export type DemoStore = {
  version: 2;
  members: DemoMember[];
  trainers: DemoTrainer[];
  plans: DemoPlan[];
  payments: DemoPayment[];
  attendance: DemoAttendance[];
  workouts: DemoWorkout[];
  progress: DemoProgress[];
  diets: DemoDietPlan[];
  expenses: DemoExpense[];
  notifications: DemoNotification[];
  settings: DemoGymSettings;
  completedSets: Record<string, string[]>;
  completedWorkoutDates: Record<string, string[]>;
};
