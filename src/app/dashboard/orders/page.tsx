import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getIncomingOrderItemsForProducer, getProducerByProfileId } from "@/lib/data";
import IncomingOrdersList from "@/components/dashboard/IncomingOrdersList";

export default async function DashboardOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/orders");

  const producer = await getProducerByProfileId(user.id);
  if (!producer) return null;

  const items = await getIncomingOrderItemsForProducer(producer.id);

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold">Incoming orders</h1>
      <IncomingOrdersList initialItems={items as never} />
    </div>
  );
}
