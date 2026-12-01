export const SITE = {
  name: "Villa Inara Seaview",
  location: "Pantai Senok, Bachok, Kelantan",
  whatsapp: "60164140566",
  whatsappDisplay: "016-414 0566",
  email: "villainara666@gmail.com",
  instagram: "https://www.instagram.com/villainaraseaview",
  instagramHandle: "@villainaraseaview",
  tiktok: "https://www.tiktok.com/@villainaraseaview",
  mapsQuery: "Pantai Senok, Bachok, Kelantan",
};

export function waLink(phone: string, text?: string) {
  let p = phone.replace(/\D/g, "");
  if (p.startsWith("0")) p = "6" + p;
  return `https://wa.me/${p}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
