"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useThemeLanguage } from "@/context/ThemeLanguageContext";
import { useMotion } from "@/lib/motion";
import emailjs from "@emailjs/browser";
import { api } from "@/lib/api";
import { useProfile } from "@/hooks/useProfile";

// EmailJS env vars
const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "";
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "";
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "";
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function Contact() {
  const { language, t } = useThemeLanguage();
  const { data: profile } = useProfile();

  const c = {
    sectionTag: t("contact.section_tag", "Kontak"),
    title: t("contact.title", "Hubungi Saya"),
    subtitle: (profile?.contactSubtitle && profile.contactSubtitle[language]) || profile?.contactSubtitle?.en || profile?.contactSubtitle?.id || (language === "en" ? "Open to job opportunities, collaborations, or just having a conversation." : (language === "ja" ? "仕事の機会、コラボレーション、またはカジュアルな会話を歓迎します。" : "Terbuka untuk peluang kerja, kolaborasi, atau sekadar berdiskusi.")),
    namePlaceholder: t("contact.name_placeholder", "Nama Anda"),
    emailPlaceholder: t("contact.email_placeholder", "Email Anda"),
    subjectPlaceholder: language === "en" ? "Subject" : (language === "ja" ? "件名" : "Subjek"),
    messagePlaceholder: t("contact.message_placeholder", "Pesan Anda..."),
    send: t("contact.send_button", "Kirim Pesan"),
    sent: language === "en" ? "Sent!" : (language === "ja" ? "送信完了！" : "Terkirim!"),
    sending: t("contact.sending", "Mengirim..."),
    successMsg: t("contact.success", "Terima kasih! Pesan Anda sudah terkirim, saya akan segera membalas."),
    errorMsg: language === "en" ? "Failed to send message. Please try again." : (language === "ja" ? "メッセージの送信に失敗しました。" : "Gagal mengirim pesan. Silakan coba lagi."),
    tryAgain: language === "en" ? "Try Again" : (language === "ja" ? "もう一度試す" : "Coba Lagi"),
  };
  const ref = useRef(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [lastLang, setLastLang] = useState(language);
  const { slideUp, slideLeft, slideRight, stagger } = useMotion();

  // Reset status saat bahasa berubah
  if (language !== lastLang) {
    setLastLang(language);
    if (status !== "idle" && status !== "sending") setStatus("idle");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;
    setStatus("sending");

    // ── Strategi pengiriman ──────────────────────────────────────────
    // 1. Coba backend API (jika NEXT_PUBLIC_API_URL dikonfigurasi)
    // 2. Fallback ke EmailJS (jika SERVICE_ID dikonfigurasi)
    // 3. Fallback ke mailto: (jika keduanya tidak ada)
    // ────────────────────────────────────────────────────────────────

    // 1. Backend API
    if (BACKEND_URL) {
      try {
        await api.sendContact({
          name: form.name,
          email: form.email,
          subject: form.subject || `Pesan dari ${form.name}`,
          message: form.message,
        });
        setStatus("sent");
        setForm({ name: "", email: "", subject: "", message: "" });
        return;
      } catch (err) {
        console.warn("Backend contact failed, trying EmailJS fallback:", err);
        // Lanjut ke fallback EmailJS
      }
    }

    // 2. EmailJS fallback
    if (SERVICE_ID && SERVICE_ID !== "your_service_id") {
      try {
        await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, {
          publicKey: PUBLIC_KEY,
        });
        setStatus("sent");
        setForm({ name: "", email: "", subject: "", message: "" });
        return;
      } catch (err) {
        console.error("EmailJS error:", err);
        setStatus("error");
        return;
      }
    }

    // 3. Mailto fallback
    const subject = encodeURIComponent(
      form.subject || `Pesan dari ${form.name}`,
    );
    const body = encodeURIComponent(
      `Nama: ${form.name}\nEmail: ${form.email}\n\n${form.message}`,
    );
    const mailToTarget = profile?.email || "demo@example.com";
    window.open(
      `mailto:${mailToTarget}?subject=${subject}&body=${body}`,
    );
    setStatus("idle");
  };

  const contactItems = [
    {
      icon: <Mail size={18} />,
      label: "Email",
      value: profile?.email || "demo@example.com",
      href: `mailto:${profile?.email || "demo@example.com"}`,
    },
    {
      icon: <Phone size={18} />,
      label: "Telepon",
      value: profile?.phone || "081234567890",
      href: `tel:${profile?.phone || "081234567890"}`,
    },
    {
      icon: <MapPin size={18} />,
      label: "Lokasi",
      value: profile?.location || "Jakarta, Indonesia",
      href: null,
    },
  ];

  return (
    <section
      id="contact"
      className="section-shell bg-cream-dark pt-10 pb-20 md:pt-14 md:pb-24 px-4 sm:px-6 lg:px-8"
      ref={ref}
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          variants={slideUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="mb-14 text-center"
        >
          <span className="text-xs font-medium uppercase tracking-widest text-brown">
            {c.sectionTag}
          </span>
          <h2 className="mt-2 text-3xl font-bold text-text-main lg:text-4xl">
            {c.title}
          </h2>
          <div className="section-divider" />
          <p className="mt-4 text-sm text-text-muted">{c.subtitle}</p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-start">
          {/* Contact info */}
          <motion.div
            variants={stagger(0.08)}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className="space-y-4"
          >
            {contactItems.map((item) => (
              <motion.div
                key={item.label}
                variants={slideRight}
                className="flex items-center gap-4 rounded-2xl border border-brown-light/20 bg-cream p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brown-light/20 bg-brown/10 text-brown">
                  {item.icon}
                </div>
                <div>
                  <p className="mb-0.5 text-xs text-text-muted">{item.label}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-sm font-medium text-text-main transition-colors hover:text-brown"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-text-main">
                      {item.value}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Form */}
          <motion.form
            ref={formRef}
            variants={slideLeft}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-brown-light/20 bg-cream p-5 sm:p-6"
          >
            {/* Nama */}
            <input
              type="text"
              name="from_name"
              required
              placeholder={c.namePlaceholder}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-brown-light/20 bg-cream-dark px-4 py-3 text-sm text-text-main outline-none transition-colors focus:border-brown placeholder:text-text-muted/60"
            />

            {/* Email */}
            <input
              type="email"
              name="from_email"
              required
              placeholder={c.emailPlaceholder}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-brown-light/20 bg-cream-dark px-4 py-3 text-sm text-text-main outline-none transition-colors focus:border-brown placeholder:text-text-muted/60"
            />

            {/*
              Subjek — dikirim ke backend sebagai field "subject".
              Untuk EmailJS fallback: pastikan template EmailJS memiliki
              variable {{subject}} agar field ini terkirim di email.
              Jika {{subject}} tidak ada di template, field ini diabaikan
              diam-diam oleh EmailJS tanpa error.
            */}
            <input
              type="text"
              name="subject"
              placeholder={c.subjectPlaceholder}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full rounded-xl border border-brown-light/20 bg-cream-dark px-4 py-3 text-sm text-text-main outline-none transition-colors focus:border-brown placeholder:text-text-muted/60"
            />

            {/* Pesan */}
            <textarea
              name="message"
              required
              rows={5}
              placeholder={c.messagePlaceholder}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full resize-none rounded-xl border border-brown-light/20 bg-cream-dark px-4 py-3 text-sm text-text-main outline-none transition-colors focus:border-brown placeholder:text-text-muted/60"
            />

            {/* Success */}
            {status === "sent" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 rounded-xl px-4 py-3 text-sm"
                style={{ color: "#16a34a", backgroundColor: "#f0fdf4" }}
              >
                <CheckCircle size={16} className="mt-0.5 shrink-0" />
                {c.successMsg}
              </motion.div>
            )}

            {/* Error */}
            {status === "error" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 rounded-xl px-4 py-3 text-sm"
                style={{ color: "#dc2626", backgroundColor: "#fef2f2" }}
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>
                  {c.errorMsg}{" "}
                  <a
                    href="mailto:demo@example.com"
                    className="underline font-medium"
                  >
                    demo@example.com
                  </a>
                </span>
              </motion.div>
            )}

            {/* Submit button */}
            <motion.button
              type="submit"
              disabled={status === "sending" || status === "sent"}
              whileHover={{ scale: status === "idle" ? 1.02 : 1 }}
              whileTap={{ scale: status === "idle" ? 0.98 : 1 }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brown py-3 text-sm font-semibold text-white disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {status === "sending" ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.8,
                      ease: "linear",
                    }}
                    className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                  />
                  {c.sending}
                </>
              ) : status === "sent" ? (
                <>
                  <CheckCircle size={16} />
                  {c.sent}
                </>
              ) : (
                <>
                  <Send size={15} />
                  {c.send}
                </>
              )}
            </motion.button>

            {/* Retry */}
            {status === "error" && (
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="w-full rounded-xl border border-brown-light/30 py-2.5 text-sm font-medium text-text-muted transition-colors hover:text-brown cursor-pointer"
              >
                {c.tryAgain}
              </button>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
}
