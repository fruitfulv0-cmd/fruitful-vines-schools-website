"use client";

import { useState } from "react";
import { MapPin, Phone, Mail, Send } from "lucide-react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    program: "",
    message: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
      setForm({ name: "", phone: "", email: "", program: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
      <div className="p-8 lg:p-10">
        <h2 className="text-3xl font-display font-bold text-navy dark:text-white mb-2">
          Get in Touch
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Have questions? We&apos;d love to hear from you.
        </p>

        {/* Contact info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
              <MapPin size={18} className="text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-navy dark:text-white text-sm uppercase tracking-wide mb-1">
                Visit Us
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Elewuro Area, Off Akobo-Olorunda Road,
                <br />
                Ibadan, Oyo State.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
              <Phone size={18} className="text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-navy dark:text-white text-sm uppercase tracking-wide mb-1">
                Call Us
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                (+234) 706 044 9278
                <br />
                0816 203 1717
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 md:col-span-2">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
              <Mail size={18} className="text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-navy dark:text-white text-sm uppercase tracking-wide mb-1">
                Email Us
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                info@fruitfulvines.com
                <br />
                admissions@fruitfulvines.com
              </p>
            </div>
          </div>
        </div>

        <hr className="border-gray-100 dark:border-gray-700 mb-8" />

        {status === "success" && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-300 text-sm">
            ✓ Message sent! We&apos;ll get back to you within 24 hours.
          </div>
        )}
        {status === "error" && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
            Something went wrong. Please try again or call us directly.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Chidinma Okafor"
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-primary focus:ring-primary shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+234..."
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-primary focus:ring-primary shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="chidinma@example.com"
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-primary focus:ring-primary shadow-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Interested Program
            </label>
            <select
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-primary focus:ring-primary shadow-sm"
            >
              <option value="">Select a program...</option>
              {["Crèche", "Nursery", "Primary", "College"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="How can we help you?"
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-primary focus:ring-primary shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-primary hover:bg-primary-light disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            {status === "loading" ? "Sending..." : "Send Message"}
            <Send size={16} />
          </button>
        </form>
      </div>

      {/* Map */}
      <div className="h-52 w-full bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3956.270923588241!2d3.952675314775791!3d7.435246994632731!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1039ed458eb5b56f%3A0x6bba6617c0a91176!2sElewura%2C%20Ibadan%2C%20Nigeria!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus"
          width="100%"
          height="100%"
          style={{ border: 0, filter: "grayscale(80%) opacity(0.85)" }}
          allowFullScreen
          loading="lazy"
        />
        <div className="absolute bottom-4 right-4">
          <a
            href="https://maps.google.com/?q=Elewuro+Area,+Off+Akobo-Olorunda+Road,+Ibadan,+Oyo+State"
            target="_blank"
            rel="noreferrer"
            className="bg-white text-navy text-xs font-bold px-3 py-2 rounded shadow-md hover:bg-gray-100 flex items-center gap-1"
          >
            📍 Get Directions
          </a>
        </div>
      </div>
    </div>
  );
}
