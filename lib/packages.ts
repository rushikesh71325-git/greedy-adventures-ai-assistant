import packagesData from "@/data/packages.json";
import reelsData from "@/data/reels.json";

export interface PackageInclusion {
  icon: string;
  text: string;
}

export interface PackageItem {
  slug: string;
  type: "tandem" | "course";
  name: string;
  price: number;
  currency: string;
  priceDisplay: string;
  duration: string;
  altitude?: string;
  location: string;
  inclusions: PackageInclusion[];
  included?: string[];
  exclusions?: string[];
  addOns?: string[];
  ageLimit?: string;
  weightLimit?: string;
  healthRules?: string;
  flag: string;
  image: string;
  alt: string;
  url: string;
  sourceUrl: string;
  destinationCardPrice?: string;
  destinationCardAltitude?: string;
  destinationCardSourceUrl?: string;
}

export interface ReelItem {
  id: string;
  video: string;
  poster: string;
  title: string;
  caption: string;
  countryCode: string;
  countryName: string;
}

export type ChatMediaItem =
  | {
      id: string;
      kind: "video";
      video: string;
      poster: string;
      title: string;
      caption: string;
      countryName: string;
    }
  | {
      id: string;
      kind: "photo";
      image: string;
      alt: string;
      title: string;
      caption: string;
    };

export const ALL_PACKAGES = packagesData as PackageItem[];
export const ALL_REELS = reelsData as ReelItem[];

export function getPackagesByIds(ids: string[]): {
  packages: PackageItem[];
  unknownIds: string[];
} {
  const bySlug = new Map(ALL_PACKAGES.map((pkg) => [pkg.slug, pkg]));
  const packages: PackageItem[] = [];
  const unknownIds: string[] = [];
  const seen = new Set<string>();

  for (const rawId of ids) {
    const id = rawId.trim();
    if (!id) continue;
    const found = bySlug.get(id);
    if (!found) {
      unknownIds.push(rawId);
    } else if (!seen.has(id)) {
      seen.add(id);
      packages.push(found);
    }
  }

  return { packages, unknownIds };
}

export function getMediaById(rawId: string): ChatMediaItem | null {
  const id = rawId.trim();
  if (!id) return null;

  const reel = ALL_REELS.find((r) => r.id === id);
  if (reel) {
    return {
      id: reel.id,
      kind: "video",
      video: reel.video,
      poster: reel.poster,
      title: reel.title,
      caption: reel.caption,
      countryName: reel.countryName,
    };
  }

  const pkg = ALL_PACKAGES.find((p) => p.slug === id);
  if (pkg) {
    return {
      id: pkg.slug,
      kind: "photo",
      image: pkg.image,
      alt: pkg.alt || `${pkg.name} in ${pkg.location}`,
      title: pkg.name,
      caption: `${pkg.location} · ${pkg.duration}`,
    };
  }

  return null;
}
