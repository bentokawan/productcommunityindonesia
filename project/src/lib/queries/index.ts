import { getSiteLinks } from "@/lib/queries/site";
import {
  getActivities,
  getCommunityGroups,
  getFaqs,
  getHeroData,
  getPartners,
  getSpeakerCompanies,
  getTeamMembers,
} from "@/lib/queries/home";
import { getWebinarSection } from "@/lib/queries/events";
import { getFeaturedTemplates } from "@/lib/queries/templates";

export async function getLandingData() {
  const [
    links,
    hero,
    partners,
    activities,
    groups,
    webinar,
    team,
    faqs,
    featuredTemplates,
    speakerCompanies,
  ] = await Promise.all([
    getSiteLinks(),
    getHeroData(),
    getPartners(),
    getActivities(),
    getCommunityGroups(),
    getWebinarSection(),
    getTeamMembers(),
    getFaqs(),
    getFeaturedTemplates(),
    getSpeakerCompanies(),
  ]);

  return {
    links,
    hero,
    partners,
    activities,
    groups,
    webinar,
    team,
    faqs,
    featuredTemplates,
    speakerCompanies,
  };
}
