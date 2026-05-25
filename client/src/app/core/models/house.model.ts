export interface House {
  url: string;
  name: string;
  region: string;
  coatOfArms: string;
  words: string;
  titles: string[];
  seats: string[];
  currentLord: string;
  heir: string;
  overlord: string;
  founded: string;
  founder: string;
  diedOut: string;
  ancestralWeapons: string[];
  cadetBranches: string[];
  swornMembers: string[];
}

export interface HouseSummary {
  id: string;
  url: string;
  name: string;
  region: string;
  words: string;
}

export function extractIdFromUrl(url: string): string {
  if (!url) {
    return '';
  }
  const match = url.match(/\/(\d+)$/);
  return match ? match[1] : url;
}

export function toHouseSummary(house: House): HouseSummary {
  return {
    id: extractIdFromUrl(house.url),
    url: house.url,
    name: house.name,
    region: house.region,
    words: house.words,
  };
}
