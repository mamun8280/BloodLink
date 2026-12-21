
import Link from "next/link";

export default function HeroBanner() {
  return (
    <section
      className="relative flex min-h-155 items-center overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(5,5,12,0.35), rgba(5,5,12,0.05)), url('/herro.jpeg')",
      }}
    >
      {/* Content */}
      <div className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
        <div className="max-w-xl text-white">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/15 px-4 py-2 text-sm font-semibold tracking-wider text-red-300 backdrop-blur-md">
            ❤️ BE A LIFESAVER
          </div>

          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Your One Donation Can{" "}
            <span className="text-red-400">Save Lives.</span>
          </h1>

          <p className="mt-6 text-base leading-8 text-white/80 sm:text-lg">
            A single blood donation can bring hope to someone in need.
            Connect with voluntary blood donors and make a difference
            in your community.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/search-donors"
              className="rounded-xl bg-red-600 px-7 py-3.5 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-red-700"
            >
              Find a Donor →
            </Link>

            <Link
              href="/register"
              className="rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/20"
            >
              Become a Donor
            </Link>
          </div>

          <p className="mt-8 text-sm font-medium tracking-wide text-white/60">
            Every Drop Counts. Every Donor Matters.
          </p>
        </div>
      </div>
    </section>
  );
}
