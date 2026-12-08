import { ResetForm } from "@/components/AuthForms";

export const metadata = { title: "Set new password" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold">Set new password</h1>
      <div className="card mt-6 p-6">{token ? <ResetForm token={token} /> : <p className="text-mute">Missing reset token.</p>}</div>
    </div>
  );
}
