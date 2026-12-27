
import Link from "next/link";
import {
  Heart,
  Users,
  Droplet,
  Target,
  ShieldCheck,
  HandHeart,
  ArrowRight,
  HeartHandshake,
  Activity,
  Globe,
} from "lucide-react";

const values = [
  {
    icon: Heart,
    title: "Humanity First",
    description:
      "We believe every person deserves access to life-saving blood support, regardless of their background.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "We aim to create a trustworthy community where donors and recipients can connect responsibly.",
  },
  {
    icon: Users,
    title: "Community Support",
    description:
      "We bring donors, recipients, and volunteers together to build a stronger blood donation community.",
  },
  {
    icon: Activity,
    title: "Making an Impact",
    description:
      "Every connection can make a meaningful difference in someone's life.",
  },
];

const features = [
  {
    icon: Droplet,
    title: "Find Blood Donors",
    description:
      "Search for available blood donors by blood group and location.",
  },
  {
    icon: HeartHandshake,
    title: "Donation Requests",
    description:
      "Create and explore blood donation requests to connect with people in need.",
  },
  {
    icon: HandHeart,
    title: "Support BloodLink",
    description:
      "Contribute to the BloodLink organization and support the development of the platform.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#160910] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-24 pt-36 sm:pb-32 sm:pt-44">
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-rose-600/10 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-red-500/10 blur-[100px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
            <Heart className="h-8 w-8 text-rose-400" />
          </div>

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-rose-400">
            About BloodLink
          </p>

          <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">
            Connecting Hearts,
            <span className="block text-rose-400">
              Saving Lives.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-3xl text-base leading-8 text-gray-400 sm:text-lg">
            BloodLink is a blood donation connection platform built
            to bring blood donors and people in need closer together.
            Our goal is to make finding blood support easier,
            faster, and more accessible.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/search-donors"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 font-semibold transition hover:bg-rose-500"
            >
              Find a Donor
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/donation-requests"
              className="rounded-xl border border-white/15 bg-white/4 px-6 py-3.5 font-semibold transition hover:border-rose-400/50 hover:bg-white/8"
            >
              View Donation Requests
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">
              Our Mission
            </p>

            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
              Making Blood Donation
              <span className="text-rose-400"> More Accessible</span>
            </h2>

            <p className="mt-6 leading-8 text-gray-400">
              In emergencies, finding a suitable blood donor can be
              challenging. BloodLink aims to reduce that difficulty
              by providing a platform where people can search for
              donors, publish donation requests, and connect with
              a supportive community.
            </p>

            <p className="mt-4 leading-8 text-gray-400">
              We believe technology and human kindness together can
              help build a community where people are always ready
              to support one another.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-linear-to-br from-rose-950/80 to-[#24101b] p-8 sm:p-12">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl" />

            <div className="relative">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15">
                <Target className="h-7 w-7 text-rose-400" />
              </div>

              <h3 className="text-2xl font-bold">
                Our Vision
              </h3>

              <p className="mt-4 leading-8 text-gray-300">
                To build a connected and supportive blood donation
                community where finding a donor is easier and
                helping others becomes a shared responsibility.
              </p>

              <div className="mt-9 flex items-center gap-3 border-t border-white/10 pt-6">
                <Heart className="text-rose-400" size={22} />
                <span className="font-semibold text-rose-300">
                  Every Connection Matters
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="bg-[#1d0d16] px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">
              What We Do
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              How BloodLink Helps
            </h2>

            <p className="mt-4 leading-7 text-gray-400">
              We provide simple tools to help people connect,
              communicate, and support blood donation efforts.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 transition hover:-translate-y-1 hover:border-rose-400/40"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                    <Icon size={25} />
                  </div>

                  <h3 className="text-xl font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">
              What We Believe
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Our Core Values
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="flex gap-5 rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition hover:border-rose-400/30"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                    <Icon size={24} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold">
                      {value.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-400">
                      {value.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-rose-500/20 bg-linear-to-r from-rose-950/80 to-[#29101e] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15">
            <Globe className="h-7 w-7 text-rose-400" />
          </div>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Be Part of Our Community
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-300">
            Whether you are a blood donor, volunteer, or someone
            looking for support, you can be part of the BloodLink
            community and help make a difference.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 font-semibold transition hover:bg-rose-500"
            >
              Join BloodLink
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/funding"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-semibold transition hover:bg-white/10"
            >
              Support Our Mission
              <Heart size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="px-4 pb-12">
        <div className="mx-auto flex max-w-4xl gap-4 rounded-2xl border border-amber-500/15 bg-amber-500/5 p-5">
          <ShieldCheck className="mt-1 shrink-0 text-amber-400" size={22} />

          <p className="text-sm leading-7 text-gray-400">
            BloodLink is a platform that connects blood donors and
            recipients. It is not a blood bank, medical organization,
            or blood collection center. Blood donation and medical
            decisions should always follow professional healthcare
            guidance.
          </p>
        </div>
      </section>
    </main>
  );
}
