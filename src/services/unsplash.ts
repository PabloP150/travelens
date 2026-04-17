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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapToDestination(photo: any): Destination {
  return {
    id: photo.id,
    slug: photo.slug,
    title: photo.alt_description || photo.description || "Destino increíble",
    description: photo.description || photo.alt_description || "",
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
    cityName: photo.location?.city || "Desconocido",
    gridTitle: photo.location?.name || photo.location?.city || "Destino de Viaje",
    gridSubtitle: photo.location?.country || "Explora el mundo",
  };
}

export async function fetchPopular(): Promise<Destination[]> {
  try {
    const result = await unsplash.photos.getRandom({
      query: "city travel landscape",
      count: 3,
      orientation: "portrait",
    });

    if (result.errors) {
      console.error("error occurred: ", result.errors[0]);
      return [];
    }

    const photos = Array.isArray(result.response) ? result.response : [result.response];
    return photos.map(mapToDestination);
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

    return result.response?.results.map(mapToDestination) || [];
  } catch (error) {
    console.error("searchDestinations error", error);
    return [];
  }
}

export async function fetchById(id: string): Promise<Destination | null> {
  try {
    const result = await unsplash.photos.get({ photoId: id });
    if (result.errors) {
      console.error("error occurred: ", result.errors[0]);
      return null;
    }
    return mapToDestination(result.response);
  } catch (error) {
    console.error("fetchById error", error);
    return null;
  }
}

export async function fetchRelated(location?: string, tags?: string[]): Promise<Destination[]> {
  const query = location || (tags && tags.length > 0 ? tags[0] : "beautiful destinations");
  try {
    const result = await unsplash.photos.getRandom({
      query,
      count: 4,
      orientation: "squarish",
    });

    if (result.errors) {
      return [];
    }
    
    const photos = Array.isArray(result.response) ? result.response : [result.response];
    return photos.map(mapToDestination);
  } catch {
    return [];
  }
}
