export interface SiteLinks {
  whatsappUrl: string;
  adminWhatsappUrl?: string | null;
  instagramUrl: string;
  instagramHandle: string;
  linkedinUrl: string;
}

export const FALLBACK_LINKS: SiteLinks = {
  whatsappUrl: "https://chat.whatsapp.com/productcommunityid",
  adminWhatsappUrl: null,
  instagramUrl: "https://www.instagram.com/productcommunityid/",
  instagramHandle: "@productcommunityid",
  linkedinUrl: "https://www.linkedin.com/company/productcommunityid/",
};
