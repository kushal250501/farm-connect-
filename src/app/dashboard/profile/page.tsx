import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProducerByProfileId } from "@/lib/data";
import FarmProfileForm from "@/components/dashboard/FarmProfileForm";

export default async function DashboardProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/profile");

  const producer = await getProducerByProfileId(user.id);
  if (!producer) return null;

  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-semibold">Farm profile</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        This is what buyers see on the map and on your product listings.
      </p>
      <FarmProfileForm producer={producer} />
    </div>
  );
}
