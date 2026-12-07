import { notFound } from "next/navigation";
import View from "./view";

const ROLES = ["visit", "owner", "agency", "team"] as const;
export const generateStaticParams = () => ROLES.map((role) => ({ role }));

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const match = ROLES.find((r) => r === role);
  if (!match) notFound();
  return <View role={match} />;
}
