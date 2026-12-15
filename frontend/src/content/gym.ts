export type GymImage = {
  src: string;
  title: string;
  category: string;
  alt: string;
};

export type GymFacility = {
  name: string;
  description: string;
  image: GymImage;
};

export type GymTrainer = {
  name: string;
  specialty: string;
  description: string;
  image: GymImage;
};

export type MembershipPlanPreview = {
  name: string;
  duration: string;
  price: string;
  benefits: string[];
  cta: string;
};

export const gymContent = {
  name: "NEERAJ FITNESS",
  monogram: "NF",
  hero: {
    eyebrow: "TRAIN WITH INTENT",
    title: ["BUILT FOR", "THE WORK."],
    description: "A place to build strength, find your rhythm, and come back stronger. Your next chapter starts with one session.",
    image: {
      src: "/images/hero/neeraj-fitness-hero.webp",
      title: "The training floor",
      category: "THE GYM",
      alt: "A strength gym interior at dawn with racks, barbells, and warm light",
    } satisfies GymImage,
  },
  about: {
    eyebrow: "THE NEERAJ FITNESS APPROACH",
    title: "MORE THAN A GYM.",
    copy: "Progress is built one choice at a time. Neeraj Fitness is a space for people who want to train with purpose, build lasting habits, and feel at home in the work.",
    supportingCopy: "The right environment makes showing up feel possible. The rest is yours to build.",
    values: ["STRENGTH", "DISCIPLINE", "COMMUNITY", "CONSISTENCY"],
    image: {
      src: "/images/gallery/training-floor.webp",
      title: "A place to begin",
      category: "THE SPACE",
      alt: "Strength equipment arranged across a warmly lit training space",
    } satisfies GymImage,
    detailImage: {
      src: "/images/gallery/coaching.webp",
      title: "Progress, together",
      category: "THE PEOPLE",
      alt: "A trainer guiding a member through a barbell squat",
    } satisfies GymImage,
  },
  experience: {
    eyebrow: "FIND YOUR RHYTHM",
    title: "THE GYM EXPERIENCE",
    categories: [
      { title: "STRENGTH", description: "Build a routine around the work that feels right for you." },
      { title: "CONDITIONING", description: "Find your pace and keep moving with intention." },
      { title: "COACHING", description: "Trainer services and coaching details to be confirmed." },
      { title: "COMMUNITY", description: "A place to make consistency part of your own story." },
    ],
    image: {
      src: "/images/gallery/cardio-floor.webp",
      title: "Move at your pace",
      category: "THE EXPERIENCE",
      alt: "A long view across a gym floor with training equipment in warm light",
    } satisfies GymImage,
  },
  facilities: [
    { name: "STRENGTH", description: "Build a foundation, rep by rep.", image: { src: "/images/gallery/training-floor.webp", title: "Strength", category: "TRAINING SPACE", alt: "Strength training racks in a softly lit gym" } },
    { name: "FREE WEIGHTS", description: "Room to find your own pace.", image: { src: "/images/gallery/free-weights.webp", title: "Free weights", category: "EQUIPMENT", alt: "A close view of iron dumbbells on a weight rack" } },
    { name: "CARDIO & MOVEMENT", description: "Move well. Keep moving.", image: { src: "/images/gallery/cardio-floor.webp", title: "Cardio and movement", category: "TRAINING SPACE", alt: "Cardio equipment leading into a gym training floor" } },
  ] satisfies GymFacility[],
  equipment: {
    eyebrow: "MADE FOR THE MOMENT",
    category: "STRENGTH / FREE WEIGHTS",
    title: "BUILT TO PUSH LIMITS.",
    copy: "Good equipment gets out of your way. You bring the effort; the next rep is yours.",
    image: {
      src: "/images/gallery/free-weights.webp",
      title: "The weight room",
      category: "EQUIPMENT",
      alt: "A premium close-up of iron dumbbells and plates",
    } satisfies GymImage,
  },
  gallery: [
    { src: "/images/gallery/training-floor.webp", title: "First light", category: "THE GYM", alt: "Warm light falling across strength racks and an open gym floor" },
    { src: "/images/gallery/free-weights.webp", title: "Iron & intent", category: "FREE WEIGHTS", alt: "Heavy iron dumbbells resting on a rack" },
    { src: "/images/gallery/coaching.webp", title: "Built together", category: "COACHING", alt: "A trainer coaching a member through a barbell squat" },
    { src: "/images/gallery/cardio-floor.webp", title: "Find your pace", category: "MOVEMENT", alt: "Cardio machines in a deep, warmly lit training space" },
  ] satisfies GymImage[],
  trainerPreview: {
    eyebrow: "THE PEOPLE BEHIND THE PROGRESS",
    title: "GOOD COACHING CHANGES EVERYTHING.",
    copy: "A great coach sees where you are, helps you find the next step, and keeps you moving forward.",
    note: "Trainer names, profiles, and specialties will be added after the Neeraj Fitness team is confirmed.",
    image: {
      src: "/images/gallery/coaching.webp",
      title: "One rep at a time",
      category: "COACHING",
      alt: "A trainer offering focused coaching during a strength exercise",
    } satisfies GymImage,
    profiles: [
      {
        name: "Trainer profile coming soon",
        specialty: "Specialty to be confirmed",
        description: "The Neeraj Fitness team and trainer details will be added after confirmation.",
        image: {
          src: "/images/gallery/coaching.webp",
          title: "Representative coaching image",
          category: "VISUAL PLACEHOLDER",
          alt: "Representative image of a trainer coaching a member; not a confirmed Neeraj Fitness trainer",
        },
      },
    ] satisfies GymTrainer[],
  },
  memberships: {
    eyebrow: "YOUR PACE. YOUR PLAN.",
    title: "MAKE ROOM FOR STRONGER.",
    copy: "Choose the rhythm that works for you. These demonstration prices are easy to adjust before a real launch.",
    plans: [
      { name: "MONTHLY", duration: "01 MONTH", price: "₹1,500", benefits: ["Gym access", "Member orientation"], cta: "Ask about monthly" },
      { name: "3 MONTHS", duration: "03 MONTHS", price: "₹4,000", benefits: ["Gym access", "Fitness review"], cta: "Ask about quarterly" },
      { name: "6 MONTHS", duration: "06 MONTHS", price: "₹7,000", benefits: ["Gym access", "Progress check-ins"], cta: "Ask about half yearly" },
      { name: "YEARLY", duration: "12 MONTHS", price: "₹12,000", benefits: ["Gym access", "Regular progress reviews"], cta: "Ask about yearly" },
    ] satisfies MembershipPlanPreview[],
  },
  whyChooseUs: {
    eyebrow: "WHY NEERAJ FITNESS",
    title: "GOOD TRAINING STARTS WITH SHOWING UP.",
    copy: "A clear purpose. A pace you can make your own. A little more strength with every step.",
    reasons: [
      { title: "TRAIN WITH INTENT", description: "Set a goal for today. Give your attention to the next rep." },
      { title: "BUILD A ROUTINE", description: "Small, steady choices can add up to meaningful progress." },
      { title: "MAKE IT YOURS", description: "Your training journey is personal. Your next step is yours to choose." },
    ],
  },
  community: {
    eyebrow: "STRONGER, TOGETHER",
    title: "SHOW UP FOR YOURSELF. FIND YOUR PEOPLE.",
    copy: "Every training journey is personal. The best ones make space for a little encouragement along the way.",
    image: {
      src: "/images/gallery/coaching.webp",
      title: "Better, together",
      category: "COMMUNITY",
      alt: "A member working with a coach in the strength area",
    } satisfies GymImage,
  },
  testimonials: [
    { quote: "The best progress starts with showing up. One session, one small win, then the next.", byline: "DEMO MEMBER STORY" },
    { quote: "Find your pace, trust the process, and give yourself room to grow stronger.", byline: "DEMO MEMBER STORY" },
  ],
  contact: {
    address: "Location details coming soon",
    phone: "Phone details coming soon",
    whatsapp: "WhatsApp details coming soon",
    email: "Email details coming soon",
    hours: "Opening hours to be confirmed",
    mapLabel: "Map location coming soon",
    mapUrl: null as string | null,
    instagram: "Instagram details coming soon",
    instagramUrl: null as string | null,
  },
  photoNotice: "Visual concept imagery shown for design preview. Confirmed facilities, services, team profiles, and gym photography will be added with Neeraj Fitness details.",
} as const;

