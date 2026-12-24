"use client"; // Shows pending, success and error states for a Server Action.

import { useRouter } from "next/navigation";
import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import type { ActionState } from "@/app/dashboard/owner/courses/actions";
import { Button } from "@/components/ui/button";

type Action = (previous: ActionState, form: FormData) => Promise<ActionState>;

const FormState = createContext<{ state: ActionState; pending: boolean }>({
  state: {},
  pending: false,
});

/** Field errors and the pending flag of the surrounding ActionForm. */
export function useFormState() {
  return useContext(FormState);
}

type Props = {
  action: Action;
  /** Ask this question before sending. */
  confirm?: string;
  /** Clear the fields after a successful save (for "add" forms). */
  resetOnSuccess?: boolean;
  /** Hide the success message when the change is visible by itself. */
  quiet?: boolean;
  className?: string;
  children: ReactNode;
};

function Form({ action, confirm, resetOnSuccess, quiet, className, children }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state.ok) form.current?.reset();
  }, [state, resetOnSuccess]);

  // Sent by hand so that React keeps what was typed when the server says no.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(data));
  }

  return (
    <FormState.Provider value={{ state, pending }}>
      <form ref={form} action={dispatch} onSubmit={handleSubmit} noValidate className={className}>
        {children}
        {state.error ? (
          <p role="alert" className="rounded-control bg-danger-100 px-4 py-2 text-sm font-medium text-danger-600">
            {state.error}
          </p>
        ) : null}
        {state.ok && !pending && !quiet ? (
          <p role="status" className="rounded-control bg-success-100 px-4 py-2 text-sm text-success-700">
            {state.ok}
          </p>
        ) : null}
      </form>
    </FormState.Provider>
  );
}

export function ActionForm(props: Props) {
  // A new key on each visit, so old messages do not come back after navigating.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

export function SubmitButton({ children, disabled, ...props }: ComponentProps<typeof Button>) {
  const { pending } = useFormState();
  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {children}
    </Button>
  );
}
