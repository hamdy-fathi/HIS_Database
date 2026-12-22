import { startTransition } from "react";

// React empties a form after its action runs, which would lose choices and files after a failed
// save. This sends the form itself instead, so everything stays as it was typed:
//   <form action={formAction} onSubmit={submitWithoutReset(formAction)}>
// `action` stays too, for the moment before the page's scripts have loaded.
export function submitWithoutReset(formAction: (formData: FormData) => void) {
  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}
