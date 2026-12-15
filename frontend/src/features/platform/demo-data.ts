export type DemoMember = { id: string; name: string; initials: string; phone: string; plan: string; status: "Active" | "Expiring" | "Paused"; expiry: string; joined: string; attendance: string; payment: "Paid" | "Due"; trainer: string; color: string };
export type DemoPayment = { id: string; member: string; plan: string; amount: number; method: "UPI" | "Cash" | "Card" | "Razorpay"; status: "Paid" | "Pending" | "Failed" | "Refunded"; date: string };
export type DemoTrainer = { name: string; initials: string; specialization: string; members: number; plans: number; schedule: string; color: string };
export type DemoNotification = { title: string; detail: string; time: string; kind: "Payment" | "Membership" | "Birthday" | "Activity"; unread: boolean };

export const members: DemoMember[] = [
  { id: "MB-1048", name: "Aarav Mehta", initials: "AM", phone: "+91 98765 43210", plan: "Yearly · 12 months", status: "Active", expiry: "18 Dec 2026", joined: "18 Dec 2025", attendance: "Today, 7:12 AM", payment: "Paid", trainer: "Rohan Kapoor", color: "from-orange-200 to-amber-100" },
  { id: "MB-1047", name: "Ananya Iyer", initials: "AI", phone: "+91 98201 15432", plan: "Quarterly · 3 months", status: "Expiring", expiry: "16 Dec 2026", joined: "16 Sep 2026", attendance: "Yesterday", payment: "Due", trainer: "Meera Nair", color: "from-rose-200 to-orange-100" },
  { id: "MB-1046", name: "Kabir Shah", initials: "KS", phone: "+91 98190 77321", plan: "Monthly · 1 month", status: "Active", expiry: "04 Jan 2027", joined: "04 Dec 2026", attendance: "Today, 8:04 AM", payment: "Paid", trainer: "Arjun Rao", color: "from-sky-200 to-indigo-100" },
  { id: "MB-1045", name: "Diya Reddy", initials: "DR", phone: "+91 98490 11342", plan: "Yearly · 12 months", status: "Active", expiry: "21 Feb 2027", joined: "21 Feb 2026", attendance: "Mon, 6:40 PM", payment: "Paid", trainer: "Meera Nair", color: "from-emerald-200 to-teal-100" },
  { id: "MB-1044", name: "Vihaan Patel", initials: "VP", phone: "+91 98980 66412", plan: "Quarterly · 3 months", status: "Paused", expiry: "09 Jan 2027", joined: "09 Oct 2026", attendance: "12 Oct 2026", payment: "Paid", trainer: "Rohan Kapoor", color: "from-violet-200 to-fuchsia-100" },
  { id: "MB-1043", name: "Sara Fernandes", initials: "SF", phone: "+91 98220 00814", plan: "Monthly · 1 month", status: "Active", expiry: "28 Dec 2026", joined: "28 Nov 2026", attendance: "Today, 6:52 AM", payment: "Due", trainer: "Arjun Rao", color: "from-yellow-200 to-orange-100" },
  { id: "MB-1042", name: "Ishaan Verma", initials: "IV", phone: "+91 98111 30298", plan: "Yearly · 12 months", status: "Active", expiry: "14 Mar 2027", joined: "14 Mar 2026", attendance: "Yesterday", payment: "Paid", trainer: "Meera Nair", color: "from-blue-200 to-cyan-100" },
  { id: "MB-1041", name: "Maya Krishnan", initials: "MK", phone: "+91 98401 73911", plan: "Quarterly · 3 months", status: "Expiring", expiry: "19 Dec 2026", joined: "19 Sep 2026", attendance: "Tue, 7:20 AM", payment: "Due", trainer: "Rohan Kapoor", color: "from-pink-200 to-rose-100" },
];

export const payments: DemoPayment[] = [
  { id: "TXN-93842", member: "Aarav Mehta", plan: "Annual membership", amount: 24999, method: "UPI", status: "Paid", date: "Today, 9:42 AM" },
  { id: "TXN-93841", member: "Kabir Shah", plan: "Monthly membership", amount: 2999, method: "Razorpay", status: "Paid", date: "Today, 8:15 AM" },
  { id: "TXN-93840", member: "Ananya Iyer", plan: "Personal training", amount: 4500, method: "Card", status: "Pending", date: "Today, 7:58 AM" },
  { id: "TXN-93839", member: "Diya Reddy", plan: "Quarterly membership", amount: 8999, method: "UPI", status: "Paid", date: "Yesterday" },
  { id: "TXN-93838", member: "Vihaan Patel", plan: "Membership adjustment", amount: 1200, method: "Cash", status: "Refunded", date: "Yesterday" },
  { id: "TXN-93837", member: "Sara Fernandes", plan: "Monthly membership", amount: 2999, method: "Razorpay", status: "Failed", date: "12 Oct 2026" },
];

export const trainers: DemoTrainer[] = [
  { name: "Rohan Kapoor", initials: "RK", specialization: "Strength & conditioning", members: 42, plans: 8, schedule: "Mon–Sat · 6:00 AM – 2:00 PM", color: "from-orange-200 to-amber-100" },
  { name: "Meera Nair", initials: "MN", specialization: "Functional fitness · HIIT", members: 36, plans: 7, schedule: "Mon–Fri · 7:00 AM – 3:00 PM", color: "from-violet-200 to-fuchsia-100" },
  { name: "Arjun Rao", initials: "AR", specialization: "Olympic lifting · Mobility", members: 29, plans: 6, schedule: "Tue–Sun · 2:00 PM – 10:00 PM", color: "from-sky-200 to-indigo-100" },
];

export const notifications: DemoNotification[] = [
  { title: "Membership expiring soon", detail: "Ananya Iyer · Strength Club expires in 4 days", time: "12 min ago", kind: "Membership", unread: true },
  { title: "Payment received", detail: "₹24,999 from Aarav Mehta via UPI", time: "34 min ago", kind: "Payment", unread: true },
  { title: "Member birthday", detail: "Send your wishes to Nisha Kapoor today", time: "1 hour ago", kind: "Birthday", unread: true },
  { title: "Haven't seen you in a while", detail: "3 members have been inactive for 14 days", time: "Yesterday", kind: "Activity", unread: false },
];

export const attendanceFeed = [
  { name: "Aarav Mehta", action: "Checked in", time: "9:42 AM", initials: "AM" },
  { name: "Kabir Shah", action: "Checked in", time: "9:38 AM", initials: "KS" },
  { name: "Diya Reddy", action: "Checked out", time: "9:22 AM", initials: "DR" },
  { name: "Nisha Kapoor", action: "Checked in", time: "9:15 AM", initials: "NK" },
];

export const workouts = [
  { title: "Upper body strength", category: "Strength", members: 18, trainer: "Rohan Kapoor", exercises: ["Barbell bench press", "Incline dumbbell press", "Cable chest fly", "Triceps rope pushdown"] },
  { title: "Foundations: lower body", category: "Strength", members: 24, trainer: "Meera Nair", exercises: ["Goblet squat", "Romanian deadlift", "Walking lunges", "Seated leg curl"] },
  { title: "Engine builder", category: "Cardio", members: 12, trainer: "Arjun Rao", exercises: ["Rowing intervals", "Assault bike", "Farmer carries", "Cooldown walk"] },
];

export const dietPlans = [
  { name: "Balanced performance", member: "Aarav Mehta", trainer: "Meera Nair", calories: 2280, protein: 148, carbs: 245, fats: 72, meals: [{ time: "7:00 AM", name: "Breakfast", meal: "Oats, Greek yogurt, berries & almonds" }, { time: "10:30 AM", name: "Mid-morning", meal: "Paneer and seasonal fruit" }, { time: "1:30 PM", name: "Lunch", meal: "Brown rice, dal, grilled chicken & greens" }, { time: "5:00 PM", name: "Pre-workout", meal: "Banana and peanut butter toast" }, { time: "8:30 PM", name: "Dinner", meal: "Grilled fish, sweet potato & vegetables" }] },
  { name: "Lean muscle vegetarian", member: "Diya Reddy", trainer: "Meera Nair", calories: 1940, protein: 122, carbs: 216, fats: 61, meals: [] },
];

export const expenses = [
  { title: "Studio lease · October", category: "Rent", amount: 125000, date: "01 Oct 2026", vendor: "Harbor Properties" },
  { title: "Trainer payroll", category: "Salaries", amount: 284000, date: "05 Oct 2026", vendor: "Team payroll" },
  { title: "Electricity bill", category: "Utilities", amount: 32480, date: "07 Oct 2026", vendor: "BESCOM" },
  { title: "Treadmill servicing", category: "Maintenance", amount: 12800, date: "09 Oct 2026", vendor: "FitTech Service Co." },
  { title: "Cleaning supplies", category: "Cleaning", amount: 6400, date: "10 Oct 2026", vendor: "FreshWorks" },
];

export const plans = [
  { name: "Monthly", duration: "1 month", price: 2999, members: 82, renewal: 71, featured: false, features: ["Full gym access", "Group classes", "Locker access"] },
  { name: "Quarterly", duration: "3 months", price: 8499, members: 116, renewal: 78, featured: false, features: ["Full gym access", "Group classes", "2 PT sessions"] },
  { name: "Half-Yearly", duration: "6 months", price: 14999, members: 54, renewal: 84, featured: true, features: ["All-access membership", "Unlimited classes", "Monthly PT session"] },
  { name: "Yearly", duration: "12 months", price: 24999, members: 60, renewal: 91, featured: false, features: ["All-access membership", "Unlimited classes", "Monthly PT session", "Nutrition check-in"] },
  { name: "Custom Plan", duration: "Flexible", price: 0, members: 14, renewal: 82, featured: false, features: ["Tailored duration", "Choose your services", "Flexible billing"] },
];

export const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
