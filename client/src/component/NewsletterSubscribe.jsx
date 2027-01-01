import { useState } from "react";

export default function NewsletterSubscribe() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log({ name, email });
  };

  return (
    <section className="w-full bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="max-w-md text-2xl font-bold leading-snug text-neutral-900 sm:text-[28px]">
            Subscribe to our newsletter. Sign up and enjoy 10% off your first
            order!
          </h2>

          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-md flex-col gap-3 lg:w-120"
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-full border border-neutral-300 px-5 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full rounded-full border border-neutral-300 px-5 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-neutral-900 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-neutral-800"
            >
              SIGN UP
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
