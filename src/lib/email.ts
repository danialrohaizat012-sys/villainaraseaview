import { SITE, siteUrl, waLink } from "./site";
import { fmtDate } from "./dates";
import { rm } from "./format";
import type { BookingRow } from "./booking";

async function send(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email:skip] ${to} — ${subject}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || `${SITE.name} <onboarding@resend.dev>`, to, subject, html }),
    });
    if (!res.ok) console.error("[email] gagal", res.status, await res.text());
  } catch (e) {
    console.error("[email] ralat", e);
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function summary(b: BookingRow) {
  return `
  <table style="border-collapse:collapse;font-size:14px">
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">No. Tempahan</td><td><b>${b.ref}</b></td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">Nama</td><td>${esc(b.guest_name)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">Bilik</td><td>${esc(b.rooms)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">Daftar masuk</td><td>${fmtDate(b.check_in)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">Daftar keluar</td><td>${fmtDate(b.check_out)} (${b.nights} malam)</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#7a6c5f">Jumlah</td><td>${rm(b.total, true)} — dibayar ${rm(b.paid, true)}</td></tr>
  </table>`;
}

export async function notifyBookingConfirmed(b: BookingRow) {
  const link = `${siteUrl()}/tempah/${b.ref}`;
  const wrap = (body: string) =>
    `<div style="font-family:Inter,Arial,sans-serif;color:#2a211b;max-width:560px">${body}
     <p style="color:#7a6c5f;font-size:12px;margin-top:24px">${SITE.name} · ${SITE.location}<br>
     WhatsApp ${SITE.whatsappDisplay} · ${SITE.email}</p></div>`;

  if (b.guest_email) {
    await send(
      b.guest_email,
      `Tempahan disahkan — ${b.ref}`,
      wrap(`<h2 style="font-family:Georgia,serif">Terima kasih, ${esc(b.guest_name)}!</h2>
        <p>Tempahan anda di ${SITE.name} telah disahkan.</p>${summary(b)}
        <p><a href="${link}">Lihat resit tempahan</a> · <a href="${waLink(SITE.whatsapp)}">WhatsApp kami</a></p>`),
    );
  }
  const admin = process.env.ADMIN_NOTIFY_EMAIL;
  if (admin) {
    await send(admin, `Tempahan baru ${b.ref} — ${b.guest_name}`,
      wrap(`<h3>Tempahan baru (dibayar)</h3>${summary(b)}<p>Telefon: ${esc(b.guest_phone)}</p>
        <p><a href="${siteUrl()}/admin/tempahan/${b.id}">Buka di admin</a></p>`));
  }
}
