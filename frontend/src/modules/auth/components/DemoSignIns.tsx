import { SubmitButton } from "@/components/ui/SubmitButton";
import { DEMO_PASSWORD, demoAccounts } from "@/mocks/demo-accounts";
import { demoSignInAction } from "@/modules/auth/demo-actions";

// Mock mode only: one button per role, so the demo can switch roles without typing. The same
// accounts work in the form above, e.g. admin@his.example, with the password shown.
export function DemoSignIns() {
  return (
    <section aria-labelledby="demo-title" className="rounded-[4px] bg-zebra p-4 short:py-3">
      <h2 id="demo-title" className="font-display text-xl leading-none font-bold">
        Demo sign-ins
      </h2>
      <p className="mt-1 text-base text-muted">Made-up accounts. Password for all of them: {DEMO_PASSWORD}</p>
      <ul className="mt-3 grid grid-cols-4 gap-2 max-sm:grid-cols-2">
        {demoAccounts.map((account) => (
          <li key={account.role}>
            <form action={demoSignInAction} title={`${account.email}. ${account.note}`}>
              <input type="hidden" name="email" value={account.email} />
              <SubmitButton variant="quiet" size="small" pendingLabel="Wait…" className="w-full bg-page px-1">
                {account.label}
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
