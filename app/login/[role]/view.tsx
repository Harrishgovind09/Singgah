"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROLES, SignIn } from "@/components/auth";
import { Shell } from "@/components/shell";
import { useStore, type Role } from "@/lib/store";

export default function LoginView({ role }: { role: Role }) {
  const router = useRouter();
  const who = useStore().auth[role];
  return (
    <Shell>
      {who && (
        <Link href={ROLES[role].home} className="btn mx-auto flex max-w-md">You are signed in. Continue →</Link>
      )}
      <SignIn role={role} done={() => router.push(ROLES[role].home)} />
      <p className="text-center text-sm">
        Not you?{" "}
        {(Object.keys(ROLES) as Role[]).filter((r) => r !== role).map((r) => (
          <Link key={r} href={`/login/${r}`} className="mx-1 font-semibold text-red underline">{ROLES[r].title}</Link>
        ))}
      </p>
    </Shell>
  );
}
