
"use client";

import Link from "next/link";
import {
  Search,
  Droplets,
  HeartHandshake,
  UserPlus,
  CalendarCheck,
  Heart,
  ClipboardCheck,
  Clock,
  Apple,
  GlassWater,
  Moon,
  ShieldCheck,
  Users,
  ArrowRight,
  Star,
  Quote,
  AlertCircle,
  BookOpen,
  MessageCircle,
  HandHeart,
  HelpCircle,
  Plus,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import HeroBanner from "./components/home/HeroBanner";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Register as a donor and complete your profile with your blood group and location.",
  },
  {
    number: "02",
    icon: Search,
    title: "Find a Donor",
    description:
      "Search for available blood donors by blood group, district, and upazila.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Connect & Coordinate",
    description:
      "Contact the donor directly and coordinate the blood donation when needed.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Save a Life",
    description:
      "Complete the donation process and help someone get the blood they need.",
  },
];

const tips = [
  {
    icon: Apple,
    title: "Eat Healthy Food",
    description:
      "Eat a balanced meal before donating. Include iron-rich foods in your regular diet.",
  },
  {
    icon: GlassWater,
    title: "Stay Hydrated",
    description:
      "Drink enough water before and after donating blood to help maintain hydration.",
  },
  {
    icon: Moon,
    title: "Get Enough Sleep",
    description:
      "Have a good night's sleep before your donation day so you feel rested.",
  },
  {
    icon: Clock,
    title: "Take Your Time",
    description:
      "Avoid rushing. Rest after donation and follow the instructions given by healthcare staff.",
  },
  {
    icon: ShieldCheck,
    title: "Check Eligibility",
    description:
      "Make sure you meet the donation requirements. Consult healthcare professionals if unsure.",
  },
  {
    icon: Heart,
    title: "Care After Donation",
    description:
      "Follow post-donation guidance and avoid strenuous activities until you feel well.",
  },
];

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const features = [
  {
    icon: Search,
    title: "Easy Donor Search",
    description:
      "Find blood donors by blood group, district, and upazila when every moment matters.",
  },
  {
    icon: Users,
    title: "Community Support",
    description:
      "Connect with a community of people who are ready to help others in need.",
  },
  {
    icon: ShieldCheck,
    title: "Simple Coordination",
    description:
      "Access donation request information and coordinate with potential donors.",
  },
];

const reviews = [
  {
    name: "Rahim Ahmed",
    role: "Blood Donor",
    location: "Tangail, Bangladesh",
    initials: "RA",
    rating: 5,
    review:
      "BloodLink makes it easier to connect with people who need blood. I love the idea of helping someone in an emergency.",
  },
  {
    name: "Nusrat Jahan",
    role: "Community Member",
    location: "Dhaka, Bangladesh",
    initials: "NJ",
    rating: 5,
    review:
      "The platform is simple and easy to understand. Finding potential blood donors by location is a really helpful feature.",
  },
  {
    name: "Sakib Hasan",
    role: "Blood Donor",
    location: "Mymensingh, Bangladesh",
    initials: "SH",
    rating: 5,
    review:
      "I believe blood donation can save lives. BloodLink is a great initiative to bring donors and people in need together.",
  },
  {
    name: "Ayesha Akter",
    role: "Community Member",
    location: "Gazipur, Bangladesh",
    initials: "AA",
    rating: 5,
    review:
      "A meaningful platform with a beautiful purpose. I hope more people join this community and come forward to donate blood.",
  },
];

const awarenessItems = [
  {
    icon: Heart,
    title: "One Donation Can Help Others",
    description:
      "A blood donation may help patients who need blood during medical treatment, surgery, or emergencies.",
  },
  {
    icon: Users,
    title: "Everyone Can Spread Awareness",
    description:
      "Share reliable information about blood donation and encourage eligible people to learn more.",
  },
  {
    icon: ShieldCheck,
    title: "Safety Comes First",
    description:
      "Blood donation should always take place through an appropriate donation center under qualified supervision.",
  },
];

const communityItems = [
  {
    number: "01",
    title: "Become a Donor",
    description:
      "Create your account and share your donor information to help people find potential donors.",
    icon: Droplets,
  },
  {
    number: "02",
    title: "Help Someone",
    description:
      "Explore donation requests and connect with people who are looking for blood.",
    icon: HeartHandshake,
  },
  {
    number: "03",
    title: "Spread the Word",
    description:
      "Invite friends and family to join a community built around helping others.",
    icon: Users,
  },
];

const faqs = [
  {
    question: "What is BloodLink?",
    answer:
      "BloodLink is a platform that helps connect blood donors with people who need blood. It provides donor search and donation request features to make coordination easier.",
  },
  {
    question: "Can I search for donors without creating an account?",
    answer:
      "Yes. You can visit the Find a Donor page and search for potential donors by blood group and location without logging in.",
  },
  {
    question: "How can I become a blood donor?",
    answer:
      "Create an account, complete your profile with your blood group and location, and make sure your donor information is accurate.",
  },
  {
    question: "How can I create a blood donation request?",
    answer:
      "Create an account and log in to BloodLink. You can then access the donation request feature from your dashboard.",
  },
  {
    question: "Does BloodLink collect or provide blood?",
    answer:
      "No. BloodLink is a connection platform. It does not collect, store, test, or supply blood. Actual donation arrangements should be made through appropriate healthcare facilities.",
  },
  {
    question: "Who decides whether someone is eligible to donate blood?",
    answer:
      "A qualified healthcare professional or authorized blood donation center determines donor eligibility. BloodLink does not provide medical clearance.",
  },
];

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 35,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
      },
    },
  };

  return (
    <main className="overflow-hidden">
      <HeroBanner />

      {/* How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              <Droplets size={16} />
              Simple Process
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              How <span className="text-red-400">BloodLink</span> Works
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              Connecting blood donors with people in need through a simple
              and reliable process. Every connection can make a difference.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={shouldReduceMotion ? {} : { y: -8 }}
                  className="group relative rounded-2xl border border-white/10 bg-white/4 p-6 transition-all duration-300 hover:border-red-400/30 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition group-hover:bg-red-500 group-hover:text-white">
                      <Icon size={23} />
                    </div>

                    <span className="text-3xl font-black text-white/10">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/55">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/search-donors"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:from-red-700 hover:to-rose-700"
            >
              Find a Donor
              <Search size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Blood Donation Tips */}
      <section
        id="blood-donation-tips"
        className="scroll-mt-24 border-t border-white/5 bg-[#1d0d16] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300">
              <Heart size={16} />
              Donate Safely
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Blood Donation <span className="text-red-400">Tips</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              A few simple preparations and aftercare practices can help
              make your blood donation experience safer and more comfortable.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tips.map((tip, index) => {
              const Icon = tip.icon;

              return (
                <motion.div
                  key={tip.title}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={shouldReduceMotion ? {} : { y: -6 }}
                  className="group flex gap-4 rounded-2xl border border-white/10 bg-white/4 p-6 transition-all duration-300 hover:border-red-400/30 hover:bg-white/[0.07]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition group-hover:bg-red-500 group-hover:text-white">
                    <Icon size={22} />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-red-400">
                      TIP 0{index + 1}
                    </span>

                    <h3 className="mt-1 text-lg font-bold text-white">
                      {tip.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-white/55">
                      {tip.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-10 rounded-2xl border border-amber-400/20 bg-amber-400/6 p-5 text-center">
            <div className="flex items-center justify-center gap-2 text-sm font-bold text-amber-300">
              <ClipboardCheck size={18} />
              Important Reminder
            </div>

            <p className="mx-auto mt-2 max-w-3xl text-sm leading-7 text-white/60">
              Blood donation eligibility and preparation requirements may
              vary. Always follow the instructions of qualified healthcare
              professionals and the blood donation center.
            </p>
          </div>
        </div>
      </section>

      {/* Blood Groups */}
      <section
        id="blood-groups"
        className="border-t border-white/5 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              <Droplets size={16} />
              Find Your Match
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Explore <span className="text-red-400">Blood Groups</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              Every blood group matters. Explore blood groups and find
              potential donors when someone needs help.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
            {bloodGroups.map((group, index) => (
              <motion.div
                key={group}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: shouldReduceMotion ? 0 : index * 0.07,
                  duration: shouldReduceMotion ? 0 : 0.5,
                }}
                whileHover={shouldReduceMotion ? {} : { y: -8, scale: 1.03 }}
              >
                <Link
                  href={`/search-donors?bloodGroup=${encodeURIComponent(group)}`}
                  className="group flex flex-col items-center rounded-2xl border border-white/10 bg-white/4 p-6 transition-all duration-300 hover:border-red-400/40 hover:bg-white/[0.08] md:p-8"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-400 transition-colors group-hover:bg-red-500 group-hover:text-white">
                    <Droplets size={28} />
                  </div>

                  <h3 className="text-3xl font-black text-white">
                    {group}
                  </h3>

                  <span className="mt-2 text-sm font-medium text-white/45 transition-colors group-hover:text-red-300">
                    Find Donors
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/search-donors"
              className="inline-flex items-center gap-2 text-sm font-bold text-red-400 transition hover:text-red-300"
            >
              Explore All Donors
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose BloodLink */}
      <section
        id="why-bloodlink"
        className="border-t border-white/5 bg-[#1d0d16] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300">
              <HeartHandshake size={16} />
              Why BloodLink
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Every Connection <span className="text-red-400">Matters</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              BloodLink helps donors and people in need connect through
              a simple and accessible platform.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: shouldReduceMotion ? 0 : index * 0.15,
                    duration: shouldReduceMotion ? 0 : 0.6,
                  }}
                  whileHover={shouldReduceMotion ? {} : { y: -8 }}
                  className="rounded-2xl border border-white/10 bg-white/4 p-8 transition-colors hover:border-red-400/30 hover:bg-white/[0.07]"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                    <Icon size={28} />
                  </div>

                  <h3 className="mb-3 text-xl font-bold text-white">
                    {feature.title}
                  </h3>

                  <p className="text-sm leading-7 text-white/55">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency Blood Request */}
      <section
        id="emergency-request"
        className="border-t border-white/5 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl border border-red-400/20 bg-linear-to-br from-[#571528] via-[#351321] to-[#1d0d16] p-8 shadow-2xl shadow-red-950/20 md:p-12"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-red-500/15 blur-3xl" />

            <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-red-300/20 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-200">
                  <AlertCircle size={17} />
                  Need Blood Urgently?
                </span>

                <h2 className="mt-6 max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                  Every Second Matters.{" "}
                  <span className="text-red-300">
                    Find Help Today.
                  </span>
                </h2>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
                  Explore available blood donors or check existing donation
                  requests. Connect with potential donors and coordinate
                  directly when blood is needed.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <Link
                    href="/search-donors"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:bg-red-500"
                  >
                    Search Donors
                    <Search size={18} />
                  </Link>

                  <Link
                    href="/donation-requests"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/10"
                  >
                    View Requests
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>

              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : { scale: [1, 1.08, 1] }
                }
                transition={{ duration: 2.5, repeat: Infinity }}
                className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border border-red-300/20 bg-red-500/10 text-red-400 md:h-40 md:w-40"
              >
                <Heart size={75} fill="currentColor" />
              </motion.div>
            </div>

            <p className="relative mt-8 border-t border-white/10 pt-5 text-xs leading-6 text-white/40">
              BloodLink helps people connect with potential donors. In a
              medical emergency, contact emergency services or a healthcare
              facility immediately.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Blood Donation Awareness */}
      <section
        id="blood-awareness"
        className="border-t border-white/5 bg-[#1d0d16] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300">
              <BookOpen size={16} />
              Spread Awareness
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Small Actions,{" "}
              <span className="text-red-400">Big Impact</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              Awareness, responsible donation, and community participation
              can help build a stronger culture of blood donation.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {awarenessItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: shouldReduceMotion ? 0 : index * 0.12,
                    duration: shouldReduceMotion ? 0 : 0.6,
                  }}
                  whileHover={shouldReduceMotion ? {} : { y: -7 }}
                  className="group rounded-2xl border border-white/10 bg-white/4 p-7 transition-all duration-300 hover:border-red-400/30 hover:bg-white/[0.07]"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition group-hover:bg-red-500 group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-xl font-bold text-white">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/55">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community */}
      <section
        id="join-community"
        className="border-t border-white/5 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              <Users size={16} />
              Together We Can
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Join the <span className="text-red-400">BloodLink</span> Community
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              You do not need to do something extraordinary to make a
              difference. Start with a small step and be part of the change.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {communityItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.number}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{
                    delay: shouldReduceMotion ? 0 : index * 0.12,
                  }}
                  whileHover={shouldReduceMotion ? {} : { y: -7 }}
                  className="group rounded-2xl border border-white/10 bg-white/4 p-7 transition-all duration-300 hover:border-red-400/30 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition group-hover:bg-red-500 group-hover:text-white">
                      <Icon size={27} />
                    </div>

                    <span className="text-4xl font-black text-white/10">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-white">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/55">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:from-red-700 hover:to-rose-700"
            >
              Join BloodLink
              <UserPlus size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Community Reviews */}
      <section
        id="reviews"
        className="border-t border-white/5 bg-[#1d0d16] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-300">
              <Star size={16} />
              Community Feedback
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              What People <span className="text-red-400">Say</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              Every connection starts with a community that cares.
              Here are some sample experiences from our community.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, index) => (
              <motion.div
                key={review.name}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  delay: shouldReduceMotion ? 0 : index * 0.12,
                  duration: shouldReduceMotion ? 0 : 0.6,
                }}
                whileHover={shouldReduceMotion ? {} : { y: -8 }}
                className="group relative flex flex-col rounded-2xl border border-white/10 bg-white/4 p-6 transition-all duration-300 hover:border-red-400/30 hover:bg-white/[0.07]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} size={15} fill="currentColor" />
                    ))}
                  </div>

                  <Quote
                    size={30}
                    className="text-red-400/30 transition-colors group-hover:text-red-400/70"
                  />
                </div>

                <p className="flex-1 text-sm leading-7 text-white/65">
                  &ldquo;{review.review}&rdquo;
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10 text-sm font-bold text-red-300">
                      {review.initials}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-white">
                        {review.name}
                      </h3>

                      <p className="mt-1 text-xs text-red-300">
                        {review.role}
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        {review.location}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <p className="mt-7 text-center text-xs text-white/35">
            Note: These are illustrative demo reviews, not verified user testimonials.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="border-t border-white/5 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              <HelpCircle size={16} />
              Got Questions?
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Frequently Asked <span className="text-red-400">Questions</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
              Find answers to some common questions about using BloodLink.
            </p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.details
                key={faq.question}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                }}
                className="group rounded-2xl border border-white/10 bg-white/4 p-5 transition-all duration-300 open:border-red-400/30 open:bg-white/[0.07] sm:p-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                  <span className="text-sm font-bold leading-6 text-white sm:text-base">
                    {faq.question}
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400 transition group-open:rotate-45 group-open:bg-red-500 group-open:text-white">
                    <Plus size={18} />
                  </span>
                </summary>

                <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-white/55">
                  {faq.answer}
                </p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* Support BloodLink */}
      <section
        id="support-bloodlink"
        className="border-t border-white/5 bg-[#1d0d16] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl border border-rose-400/20 bg-linear-to-br from-[#421426] via-[#301321] to-[#190c14] px-6 py-14 text-center shadow-2xl shadow-red-950/20 md:px-16"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-red-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-rose-500/10 blur-3xl" />

            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400">
              <HandHeart size={34} />
            </div>

            <span className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-red-300/20 bg-red-400/10 px-4 py-2 text-xs font-semibold text-red-200">
              <Heart size={14} />
              Support Our Mission
            </span>

            <h2 className="relative mt-5 text-3xl font-extrabold text-white sm:text-4xl">
              Help Us Make a <span className="text-red-400">Difference</span>
            </h2>

            <p className="relative mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              Your contribution can help support the BloodLink platform
              and its mission of connecting blood donors with people in need.
              Every contribution is appreciated.
            </p>

            <div className="relative mt-8">
              <Link
                href="/funding"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:bg-red-500"
              >
                Support BloodLink
                <HeartHandshake size={18} />
              </Link>
            </div>

            <p className="relative mt-5 text-xs leading-6 text-white/35">
              Contributions support BloodLink organization, not individual
              blood recipients.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Become a Donor */}
      <section
        id="become-a-donor"
        className="border-t border-white/5 bg-[#160910] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.7 }}
            className="relative overflow-hidden rounded-3xl border border-red-400/20 bg-linear-to-br from-[#47182b] via-[#321321] to-[#1d0d16] px-6 py-14 text-center shadow-2xl shadow-red-950/30 md:px-16"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-red-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl" />

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : { scale: [1, 1.12, 1] }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-400"
            >
              <Heart size={34} fill="currentColor" />
            </motion.div>

            <h2 className="relative text-3xl font-extrabold text-white md:text-4xl">
              Be Someone&apos;s Reason to Live
            </h2>

            <p className="relative mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
              Your decision to donate blood can make a life-changing
              difference. Join BloodLink and become part of a community
              that cares.
            </p>

            <div className="relative mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-1 hover:bg-red-500"
              >
                Become a Donor
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/search-donors"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/10"
              >
                Find a Donor
                <Search size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
