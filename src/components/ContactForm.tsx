"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { contactCopy } from "@/content/contact";
import { validateContact, type ContactErrors, type ContactField } from "@/lib/contact-validation";
import styles from "@/app/milestone.module.css";

const { fields, errors: copyErrors } = contactCopy;
const fieldNames = ["name", "email", "message"] as const;

export default function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "success">("idle");
  const successRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "idle" && restoreFocus.current) {
      restoreFocus.current = false;
      nameRef.current?.focus();
    }
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setNotice("");
    setErrors({});

    function showErrors(fieldErrors: ContactErrors) {
      setErrors(fieldErrors);
      const first = fieldNames.find((name) => fieldErrors[name]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }

    const result = validateContact(data);
    if (!result.success) {
      showErrors(result.fields);
      setNotice(copyErrors.invalid);
      return;
    }

    setStatus("pending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = await response.json();
      if (response.ok && payload.ok) {
        setStatus("success");
        return;
      }
      if (payload.fields) showErrors(payload.fields);
      setNotice(payload.error || copyErrors.unavailable);
    } catch {
      setNotice(copyErrors.unavailable);
    }
    setStatus("idle");
  }

  function fieldProps(name: ContactField) {
    return {
      id: `contact-${name}`,
      name,
      required: true,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
      onChange: () => {
        if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
      },
    };
  }

  return (
    <div className={styles.contactForm}>
      <div role="status" aria-live="polite">
        {status === "success" && <p ref={successRef} tabIndex={-1}>{contactCopy.thanks}</p>}
      </div>
      {status === "success" ? (
        <button type="button" className={styles.link} onClick={() => {
          restoreFocus.current = true;
          setStatus("idle");
        }}>{contactCopy.another}</button>
      ) : (
        <form className={styles.form} method="post" onSubmit={submit} noValidate>
          {fieldNames.map((name) => (
            <div key={name} className={styles.field}>
              <label htmlFor={`contact-${name}`}>{fields[name]}</label>
              {name === "message" ? (
                <textarea {...fieldProps(name)} rows={6} autoComplete="off" inputMode="text" />
              ) : (
                <input
                  {...fieldProps(name)}
                  ref={name === "name" ? nameRef : undefined}
                  type={name === "email" ? "email" : "text"}
                  autoComplete={name}
                  inputMode={name === "email" ? "email" : "text"}
                />
              )}
              {errors[name] && <p id={`contact-${name}-error`}>{errors[name]}</p>}
            </div>
          ))}
          <div hidden>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className={styles.submit} type="submit" disabled={status === "pending"}>
            {status === "pending" ? contactCopy.sending : contactCopy.submit}
          </button>
        </form>
      )}
      <p role="alert" aria-live="assertive" className={styles.notice}>{notice}</p>
    </div>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus(contactCopy.copied);
    } catch {
      setStatus(contactCopy.copyFailed);
    }
  }

  return (
    <div>
      <a className={styles.link} href={`mailto:${email}`}>{email}</a>
      <button type="button" className={styles.link} onClick={copy}>{contactCopy.copy}</button>
      <p role="status">{status}</p>
    </div>
  );
}
