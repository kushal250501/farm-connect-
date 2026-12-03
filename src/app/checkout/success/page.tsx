import { getOrderBySessionId } from "@/lib/data";
import SuccessClient from "@/components/checkout/SuccessClient";

export default async function CheckoutSuccessPage({
  searchParams,
}: PageProps<"/checkout/success">) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : "";
  const order = sessionId ? await getOrderBySessionId(sessionId) : null;

  return <SuccessClient order={order} sessionId={sessionId} />;
}
