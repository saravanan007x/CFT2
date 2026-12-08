import { useState } from "react";
import { useStoreSettings } from "@/shared/utils/useStoreSettings";
import { Icon } from "@/shared/components/art/Art";
import { button, outline, wrap, wa } from "@/shared/utils/site";

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const settings = useStoreSettings();
  const whatsapp = wa("hi craftestic creator!", settings.whatsappNumber);
  const saveMessage = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        "craftestic-creator-contact",
        JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      );
      setSent(true);
    } catch {
      setSent(false);
    }
  };
  return (
    <main className={`${wrap} grid gap-10 py-16 md:grid-cols-2`}>
      <div>
        <p className="font-pixel text-xs">our favourite notification? you.</p>
        <h1 className="mt-5 font-display text-4xl leading-tight text-red sm:text-5xl">
          don't leave
          <br />
          craftestic creator on read.
        </h1>
        <p className="my-6 font-hand text-2xl">questions, cute ideas or just a little hello?</p>
        {whatsapp && <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label="Start a WhatsApp message"
          className={`${button} mr-4 flex h-11 w-11 items-center justify-center`}
        >
          <Icon name="chat" className="h-6 w-6" />
        </a>}
        <a
          href="https://www.instagram.com/craftestic_creator/"
          target="_blank"
          rel="noreferrer"
          className={`${outline} mt-4`}
        >
          Instagram ↗
        </a>
        <p className="mt-5 text-sm">Phone: [phone placeholder] · WhatsApp: [WhatsApp placeholder] · Email: [email placeholder]</p>
      </div>
      <form onSubmit={saveMessage} className="min-w-0 rounded-3xl bg-cream p-5 sm:p-7">
        {[
          ["name", "your name", "text"],
          ["email", "your email", "email"],
        ].map(([name, label, type]) => (
          <label key={name} className="mb-5 block text-sm">
            {label}
            <input
              required
              name={name}
              type={type}
              className="mt-2 min-h-12 w-full rounded-xl border border-ink/30 bg-white p-3 outline-red"
            />
          </label>
        ))}
        <label className="block text-sm">
          what's on your mind?
          <textarea
            required
            name="message"
            rows={5}
            className="mt-2 w-full rounded-xl border border-ink/30 bg-white p-3 outline-red"
          />
        </label>
        <button className={`${button} mt-5`}>
          save your little hello <Icon name="arrow" />
        </button>
        <p aria-live="polite" className="mt-4 text-sm">
          {sent
            ? "your message is saved on this device. send via Instagram for a real reply."
            : "preview form — saved locally, not sent to the store."}
        </p>
      </form>
    </main>
  );
}
