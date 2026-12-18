"use client";

import { useActionState } from "react";

import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/button";
import { FormField } from "@/components/form-field";
import { loginAction, registerAction, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { error: "", fieldErrors: {} };

export function LoginForm({
  nextPath,
  registered = false,
}: {
  nextPath: string;
  registered?: boolean;
}) {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="glass-panel grid gap-5 p-6 sm:p-9" noValidate>
      <input type="hidden" name="next" value={nextPath} />
      {registered ? (
        <p className="rounded-2xl border border-emerald-200/20 bg-emerald-300/[0.06] px-4 py-3 text-sm text-emerald-100" role="status">
          Your account has been created. Sign in with your email and password to continue.
        </p>
      ) : null}
      {state.error ? (
        <p className="text-sm text-ember" role="alert">
          {state.error}
        </p>
      ) : null}
      <FormField label="Email" error={state.fieldErrors.email}>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={state.fieldErrors.email ? true : undefined}
        />
      </FormField>
      <FormField label="Password" error={state.fieldErrors.password}>
        <PasswordInput name="password" invalid={Boolean(state.fieldErrors.password)}/>
      </FormField>
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}

export function RegisterForm({nextPath="/account"}:{nextPath?:string}) {
  const [state, action, pending] = useActionState(registerAction, initial);

  return (
    <form action={action} className="glass-panel grid gap-5 p-6 sm:p-9" noValidate>
      <input type="hidden" name="next" value={nextPath}/>
      {state.error ? (
        <p className="text-sm text-ember" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="First name">
          <input name="first_name" autoComplete="given-name" />
        </FormField>
        <FormField label="Last name">
          <input name="last_name" autoComplete="family-name" />
        </FormField>
      </div>
      <FormField label="Email" error={state.fieldErrors.email}>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={state.fieldErrors.email ? true : undefined}
        />
      </FormField>
      <FormField label="Phone" error={state.fieldErrors.phone}>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={state.fieldErrors.phone ? true : undefined}
        />
      </FormField>
      <FormField label="Password" error={state.fieldErrors.password}>
        <PasswordInput name="password" autoComplete="new-password" invalid={Boolean(state.fieldErrors.password)} guide/>
      </FormField>
      <FormField label="Confirm password" error={state.fieldErrors.password_confirm}>
        <PasswordInput name="password_confirm" autoComplete="new-password" invalid={Boolean(state.fieldErrors.password_confirm)}/>
      </FormField>
      <p className="text-sm text-mute">
        This creates a customer account. Owner and developer access is not available here.
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account" : "Create account"}
      </Button>
    </form>
  );
}
