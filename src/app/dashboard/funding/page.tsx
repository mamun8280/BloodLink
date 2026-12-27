
"use client";

import { useSession } from "@/lib/auth-client";
import { RefreshCw } from "lucide-react";

import AdminFundingPage from "./AdminFundingPage";
import DonorFundingPage from "./DonorFundingPage";
import VolunteerFundingPage from "./VolunteerFundingPage";

export default function FundingPage() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#160910]">
        <RefreshCw
          size={30}
          className="animate-spin text-red-400"
        />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#160910] px-4 text-center text-white">
        Please login to access funding.
      </div>
    );
  }

  const role = (
    session.user as typeof session.user & {
      role?: string;
    }
  ).role?.toLowerCase();

  switch (role) {
    case "admin":
      return <AdminFundingPage />;

    case "donor":
      return <DonorFundingPage />;

    case "volunteer":
      return <VolunteerFundingPage />;

    default:
      return (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#160910] px-4 text-center text-white">
          Your account role is not recognized.
        </div>
      );
  }
}
