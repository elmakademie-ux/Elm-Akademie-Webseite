import { useState } from 'react';

type Errors<Values> = { [Name in keyof Values]?: string };

type FormOptions<Values> = {
  initialValues: Values;
  validate: (values: Values) => Errors<Values>;
  /** Returns an error message to show above the button, or nothing on success. */
  onSubmit: (values: Values) => Promise<string | void>;
};

/** State of a form. Errors appear after the first try to submit and then update live. */
export function useForm<Values extends object>({
  initialValues,
  validate,
  onSubmit,
}: FormOptions<Values>) {
  const [values, setValues] = useState(initialValues);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();

  const errors = validate(values);
  const isValid = Object.values(errors).every((error) => error === undefined);

  function setValue<Name extends keyof Values>(name: Name, value: Values[Name]) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit() {
    setShowErrors(true);
    setFormError(undefined);
    if (!isValid || submitting) return;
    setSubmitting(true);
    const error = await onSubmit(values);
    if (error !== undefined) {
      setFormError(error);
      setSubmitting(false);
    }
    // On success the form stays busy until its page is replaced.
  }

  return {
    values,
    setValue,
    errors: showErrors ? errors : ({} as Errors<Values>),
    formError,
    submitting,
    submit,
  };
}
