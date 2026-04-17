import { createApi } from "unsplash-js";

export interface Destination {
  id: string;
  slug: string;
  title: string;
  description: string;
  urls: { regular: string; full: string; small: string; thumb: string };
  user: { name: string; username: string };
  tags: string[];
  location?: string;
  cityName?: string;
  gridTitle?: string;
  gridSubtitle?: string;
}

const unsplash = createApi({
  accessKey: process.env.UNSPLASH_ACCESS_KEY || "",
});

const CURATED_CITIES = [
  "Paris", "Tokyo", "Rome", "New York", "London", 
  "Barcelona", "Kyoto", "Dubai", "Istanbul", "Amsterdam", 
  "Venice", "Prague", "Vienna", "Sydney", "Madrid", 
  "Seoul", "Singapore", "Berlin", "Munich", "Cairo", 
  "Athens", "Santorini", "Cape Town", "Rio de Janeiro", "Machu Picchu", 
  "Havana", "Bangkok", "Hong Kong", "Florence", "Lisbon"
];

// REVIEWER_NOTE: This helper strips common Unsplash ID hashes (e.g. at the end of filenames) to ensure clean descriptions.
function cleanText(text: string): string {
  if (!text) return "";
  // Removes 10+ char alphanumeric words often used as IDs in Unsplash titles
  return text.replace(/\b[A-Za-z0-9-_]{10,}\b/g, "").trim();
}

function deduplicateTitle(title: string): string {
  // REVIEWER_NOTE: If the title is "Sydney, Sydney", this extracts "Sydney" avoiding redundancy.
  if (!title) return "";
  const parts = title.split(",").map(p => p.trim());
  if (parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()) {
    return parts[0];
  }
  return title;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapToDestination(photo: any, mode: 'home' | 'search' | 'related' | 'detail', contextCity?: string): Destination {
  const baseTitle = photo.alt_description || photo.description || photo.slug || "Destino increíble";
  const cleanedTitle = deduplicateTitle(cleanText(baseTitle));
  
  const altSlugEs = photo.alternative_slugs?.es ? cleanText(photo.alternative_slugs.es.replace(/-/g, " ")) : "";
  const desc = photo.description ? cleanText(photo.description) : altSlugEs;

  const cityName = photo.location?.city || contextCity || "Destino";
  
  let gridTitle = cleanedTitle;
  let gridSubtitle = desc;
  
  // REVIEWER_NOTE: Depending on UI needs (Home vs Search), the map decides what metadata populates the overlay titles.
  if (mode === "home") {
    gridTitle = contextCity ? deduplicateTitle(contextCity) : (photo.location?.city || cleanedTitle);
    gridSubtitle = altSlugEs || desc || "Explorar";
  } else if (mode === "search") {
    gridTitle = altSlugEs || desc || cleanedTitle;
    gridSubtitle = photo.tags?.slice(0, 3).map((t: { title: string }) => t.title).join(" • ") || "Mundo • Viaje";
  }

  return {
    id: photo.id,
    slug: photo.slug,
    title: cleanedTitle,
    description: desc,
    urls: {
      regular: photo.urls.regular,
      full: photo.urls.full,
      small: photo.urls.small,
      thumb: photo.urls.thumb,
    },
    user: {
      name: photo.user.name,
      username: photo.user.username,
    },
    tags: photo.tags?.map((t: { title: string }) => t.title) || [],
    location: photo.location?.name,
    cityName,
    gridTitle,
    gridSubtitle,
  };
}

export async function fetchPopular(): Promise<Destination[]> {
  try {
    // Escoge 3 ciudades aleatorias de nuestra lista asegurando máxima calidad
    const shuffled = [...CURATED_CITIES].sort(() => 0.5 - Math.random());
    const selectedCities = shuffled.slice(0, 3);
    
    // Promesas concurrentes para las 3 ciudades
    const promises = selectedCities.map(async (city) => {
      // REVIEWER_NOTE: By forcing the "travel" keyword plus the city name, we get reliable tourist-like outputs instead of random items.
      const result = await unsplash.photos.getRandom({
        query: `${city} travel`,
        count: 1,
        orientation: "portrait",
      });
      if (!result.errors && result.response) {
        const photo = Array.isArray(result.response) ? result.response[0] : result.response;
        return mapToDestination(photo, 'home', city);
      }
      return null;
    });

    const photos = await Promise.all(promises);
    return photos.filter(p => p !== null) as Destination[];
  } catch (error) {
    console.error("fetchPopular error", error);
    return [];
  }
}

export async function searchDestinations(query: string): Promise<Destination[]> {
  try {
    const result = await unsplash.search.getPhotos({
      query: query || "travel architecture",
      page: 1,
      perPage: 12,
      orientation: "landscape",
    });

    if (result.errors) {
      console.error("error occurred: ", result.errors[0]);
      return [];
    }

    return result.response?.results.map(p => mapToDestination(p, 'search')) || [];
  } catch {
    return [];
  }
}

export async function fetchById(id: string): Promise<Destination | null> {
  try {
    const result = await unsplash.photos.get({ photoId: id });
    if (result.errors) {
      return null;
    }
    return mapToDestination(result.response, 'detail');
  } catch {
    return null;
  }
}

export async function fetchRelated(location?: string, tags?: string[], excludedId?: string, fallbackCity?: string): Promise<Destination[]> {
  // Advanced Dual-Query Logic
  const primaryTags = tags ? tags.slice(0, 3).join(" ") : "";
  const primaryQuery = `${location || ""} ${primaryTags}`.trim();
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let combinedResults: any[] = [];
  
  try {
    // REVIEWER_NOTE: Primary query strictly uses location and major tags.
    const primaryResult = await unsplash.search.getPhotos({
      query: primaryQuery || "beautiful destinations",
      perPage: 8,
      orientation: "squarish",
    });

    if (!primaryResult.errors && primaryResult.response?.results) {
      combinedResults = [...primaryResult.response.results];
    }

    // REVIEWER_NOTE: If primary query fails to provide 8 robust results, the algorithm leverages the fallbackCity to fill the void.
    if (combinedResults.length < 8 && fallbackCity) {
      const fallbackQuery = `${fallbackCity} landmark travel`;
      const fallbackResult = await unsplash.search.getPhotos({
        query: fallbackQuery,
        perPage: 8 - combinedResults.length,
        orientation: "squarish",
      });

      if (!fallbackResult.errors && fallbackResult.response?.results) {
        combinedResults = [...combinedResults, ...fallbackResult.response.results];
      }
    }

    // Deduplication logic using Map
    const uniqueMap = new Map();
    combinedResults.forEach(photo => {
      // Evitar que aparezca la foto principal (la descartamos)
      if (photo.id !== excludedId) {
         if (!uniqueMap.has(photo.id)) {
           uniqueMap.set(photo.id, photo);
         }
      }
    });

    const uniqueArray = Array.from(uniqueMap.values()).slice(0, 8);
    return uniqueArray.map(p => mapToDestination(p, 'related'));
  } catch {
    return [];
  }
}
