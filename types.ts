export interface PaginatedResponse<T> {
    currentPage: number;
    hasNextPage: boolean;
    results: T[];
}
  
interface Title {
    romaji: string;
    english: string | null;
    native: string | null;
}
  
export interface Media {
    id: string;
    malId?: number;
    title: Title;
    image: string;
    trailer?: {
      id: string;
      site?: string;
      thumbnail?: string;
    };
    description?: string;
    status?: string;
    cover: string;
    rating?: number;
    releaseDate?: number;
    genres: string[];
    totalEpisodes?: number;
    duration?: number;
    type: 'ANIME' | 'MANGA';
}

export interface Recommendation {
    id: number;
    malId?: number;
    title: Title;
    status: string;
    episodes: number | null;
    image: string;
    cover: string;
    rating: number | null;
    type: string;
}
  
export interface Character {
    id: number;
    role: string;
    name: {
      full: string;
      native?: string;
    };
    image: string;
    voiceActors: {
      id: number;
      language: string;
      name: {
        full: string;
        native: string;
      };
      image: string;
    }[];
}
  
export interface Staff {
    id: number;
    role: string;
    name: {
      full: string;
      native?: string;
    };
    image: string;
}

interface MediaInfo extends Media {
    popularity: number;
    startDate: { year: number, month: number, day: number };
    endDate: { year: number, month: number, day: number };
    recommendations: Recommendation[];
    characters: Character[];
    staff: Staff[];
}

export interface AnimeInfo extends MediaInfo {
    episodes?: {
        id: string;
        title: string;
        number: number;
    }[];
}

export interface MangaInfo extends MediaInfo {
    chapters?: {
        id: string;
        title: string;
        number: string;
    }[];
    volumes?: number;
}

// Jikan API Types for supplementary data
export interface JikanImage {
    jpg: { image_url: string };
    webp: { image_url: string; small_image_url: string };
}

export interface JikanCharacterData {
    character: {
        mal_id: number;
        url: string;
        images: JikanImage;
        name: string;
    };
    role: string;
    voice_actors: any[]; // Define more if needed
}

export interface JikanStaffData {
    person: {
        mal_id: number;
        url: string;
        images: JikanImage;
        name: string;
    };
    positions: string[];
}

export interface JikanCharacterResponse {
    data: JikanCharacterData[];
}

export interface JikanStaffResponse {
    data: JikanStaffData[];
}

// Detailed types for Modals
export interface CharacterRelation {
    id: number;
    malId: number | null;
    role: string;
    title: {
        romaji: string;
        english: string | null;
        native: string;
        userPreferred: string;
    };
    status: string;
    episodes: number | null;
    image: string;
    rating: number | null;
    releaseDate: number;
    type: 'ANIME' | 'MANGA' | 'ONE_SHOT' | 'NOVEL' | 'ONA';
    color: string | null;
}

export interface CharacterDetails {
    id: number;
    name: {
        first: string | null;
        last: string | null;
        full: string;
        native: string | null;
        userPreferred: string;
        alternative: string[];
        alternativeSpoiler: string[];
    };
    image: string;
    description: string;
    gender: string | null;
    dateOfBirth: {
        year: number | null;
        month: number | null;
        day: number | null;
    };
    bloodType: string | null;
    age: string | null;
    height: string | null;
    relations: CharacterRelation[];
}

export interface StaffRole {
    id: number;
    title: {
        romaji: string;
        english: string | null;
        native: string;
    };
    type: 'ANIME' | 'MANGA';
    image: {
        extraLarge: string;
        large: string;
        medium: string;
    };
    color: string | null;
}

export interface StaffDetails {
    id: number;
    name: {
        first: string | null;
        last: string | null;
        full: string;
        native: string | null;
    };
    image: {
        large: string;
        medium: string;
    };
    description: string;
    siteUrl?: string;
    roles: StaffRole[];
}

// AnimePahe Streaming Types
export interface AnimePaheSearchResult {
    id: string;
    title: string;
    image: string;
    rating: number;
    releaseDate: string;
    type: string;
}

export interface PaginatedAnimePaheResponse {
    currentPage: number;
    hasNextPage: boolean;
    results: AnimePaheSearchResult[];
}

export interface AnimePaheEpisode {
    id: string;
    number: number;
    title: string;
    image: string;
    duration: string;
    url: string;
}

export interface AnimePaheInfo {
    id: string;
    title: string;
    image: string;
    // other fields if available
    episodes: AnimePaheEpisode[];
}

export interface StreamSource {
    url: string;
    quality: string;
    isM3U8: boolean;
}

export interface AnimePaheStream {
    headers: {
        Referer: string;
    };
    sources: StreamSource[];
    download?: string;
}

// MangaHere Reading Types
export interface MangaHereSearchResult {
    id: string;
    title: string;
    url: string;
}

export interface MangaHereChapter {
    id: string;
    title: string;
    number: string;
    pages: number;
}

export interface MangaHereInfo {
    id: string;
    title: string;
    chapters: MangaHereChapter[];
}

export interface MangaHerePage {
    page: number;
    img: string;
}

export interface MangaHereReadResponse {
    results: MangaHerePage[];
}