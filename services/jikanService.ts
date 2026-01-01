
import { Media, PaginatedResponse, AnimeInfo, MangaInfo, JikanCharacterResponse, JikanStaffResponse, CharacterDetails, StaffDetails, PaginatedAnimePaheResponse, AnimePaheInfo, AnimePaheStream, MangaHereSearchResult, MangaHereInfo, MangaHereReadResponse } from '../types';

/** 
 * API CONFIGURATION
 * Provide your own hosted instance of the Consumet API (https://github.com/consumet/consumet.ts)
 * or similar media metadata providers.
 */
const API_BASE_URL = 'YOUR_CONSUMET_API_URL_HERE/meta/'; // e.g. https://api.consumet.org/meta/
const JIKAN_API_BASE_URL = 'https://api.jikan.moe/v4'; // Standard public Jikan API
const ANIMEPAHE_API_BASE_URL = 'YOUR_CONSUMET_API_URL_HERE/anime/animepahe';
const MANGAHERE_API_BASE_URL = 'YOUR_CONSUMET_API_URL_HERE/manga/mangahere';

/**
 * CORS PROXY CONFIGURATION
 * A CORS proxy is required to bypass browser restrictions when fetching from certain providers.
 */
const CORS_PROXY = 'YOUR_CORS_PROXY_URL_HERE'; // e.g. https://cors-anywhere.herokuapp.com/


async function fetchAnimeHubAPI<T>(endpoint: string): Promise<T> {
  try {
    const targetUrl = `${API_BASE_URL}anilist/${endpoint}`;
    const url = `${CORS_PROXY}?url=${encodeURIComponent(targetUrl)}`;
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error(`API error! status: ${response.status}`);
    }
    
    return await response.json() as T;

  } catch (error: any) {
    console.error(`Failed to fetch from AnimeHub API (endpoint: ${endpoint}):`, error);
    throw new Error(`Failed to fetch data for ${endpoint}. Please try again later.`);
  }
}

async function fetchAnimeHubMangaAPI<T>(endpoint: string): Promise<T> {
    try {
      const targetUrl = `${API_BASE_URL}anilist-manga/${endpoint}`;
      const url = `${CORS_PROXY}?url=${encodeURIComponent(targetUrl)}`;
      const response = await fetch(url);
      
      if (!response.ok) {
          throw new Error(`API error! status: ${response.status}`);
      }
      
      return await response.json() as T;
  
    } catch (error: any) {
      console.error(`Failed to fetch from AnimeHub API (endpoint: ${endpoint}):`, error);
      throw new Error(`Failed to fetch data for ${endpoint}. Please try again later.`);
    }
}

async function fetchJikanAPI<T>(endpoint: string): Promise<T> {
  try {
    // Jikan has a rate limit, so a small delay can help
    await new Promise(resolve => setTimeout(resolve, 300));
    const response = await fetch(`${JIKAN_API_BASE_URL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`Jikan API error! status: ${response.status}`);
    }
    return await response.json() as T;
  } catch (error: any) {
    console.error(`Failed to fetch from Jikan API (endpoint: ${endpoint}):`, error);
    throw new Error(`Failed to fetch Jikan data for ${endpoint}.`);
  }
}

async function fetchWithCorsProxy<T>(baseUrl: string, endpoint: string): Promise<T> {
    try {
        const targetUrl = `${baseUrl}/${endpoint}`;
        const url = `${CORS_PROXY}?url=${encodeURIComponent(targetUrl)}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Proxied API error! status: ${response.status} for ${targetUrl}`);
        }
        return await response.json() as T;
    } catch (error: any) {
        console.error(`Failed to fetch from proxied API (endpoint: ${endpoint}):`, error);
        throw new Error(`Failed to fetch data for ${endpoint}. Please try again later.`);
    }
}


// Anime
export const getTrendingAnime = (page: number = 1, perPage: number = 10) =>
  fetchAnimeHubAPI<PaginatedResponse<Media>>(`trending?page=${page}&perPage=${perPage}`);

export const getPopularAnime = (page: number = 1, perPage: number = 10) =>
  fetchAnimeHubAPI<PaginatedResponse<Media>>(`popular?page=${page}&perPage=${perPage}`);

export const getRecentAnime = () =>
  fetchAnimeHubAPI<{ results: Media[] }>(`recent`);

// Manga
export const getTrendingManga = () =>
  fetchAnimeHubMangaAPI<{ results: Media[] }>(`trending`);

export const getPopularManga = () =>
  fetchAnimeHubMangaAPI<{ results: Media[] }>(`popular`);

export const getRecentManga = () =>
  fetchAnimeHubMangaAPI<{ results: Media[] }>(`recent`);

// General Media
export const searchMedia = (type: 'anime' | 'manga', query: string, page: number = 1) => {
    if (type === 'anime') {
        return fetchAnimeHubAPI<PaginatedResponse<Media>>(`${encodeURIComponent(query)}?page=${page}`);
    } else {
        return fetchAnimeHubMangaAPI<{ results: Media[] }>(`${encodeURIComponent(query)}`);
    }
}

export const getMediaInfo = (type: 'anime' | 'manga', id: string) => {
    if (type === 'anime') {
        return fetchAnimeHubAPI<AnimeInfo>(`info/${id}?provider=zoro`);
    } else {
        return fetchAnimeHubMangaAPI<MangaInfo>(`info/${id}?provider=mangahere`);
    }
}

// Jikan Supplementary Data
export const getJikanCharacters = (type: 'anime' | 'manga', malId: number) =>
  fetchJikanAPI<JikanCharacterResponse>(`/${type}/${malId}/characters`);

export const getJikanStaff = (type: 'anime' | 'manga', malId: number) =>
  fetchJikanAPI<JikanStaffResponse>(`/${type}/${malId}/staff`);

// Character and Staff Details
export const getCharacterDetails = (id: number) =>
  fetchAnimeHubAPI<CharacterDetails>(`character/${id}`);

export const getStaffDetails = (id: number) =>
  fetchAnimeHubAPI<StaffDetails>(`staff/${id}`);

// AnimePahe Streaming
export const searchAnimePahe = (query: string) =>
  fetchWithCorsProxy<PaginatedAnimePaheResponse>(ANIMEPAHE_API_BASE_URL, `${encodeURIComponent(query)}?page=1`);

export const getAnimePaheEpisodes = (animepaheId: string) =>
  fetchWithCorsProxy<AnimePaheInfo>(ANIMEPAHE_API_BASE_URL, `info/${animepaheId}`);

export const getAnimePaheStreamSources = (episodeId: string) =>
  fetchWithCorsProxy<AnimePaheStream>(ANIMEPAHE_API_BASE_URL, `watch?episodeId=${episodeId}`);

// MangaHere Reading
export const searchMangaHere = (query: string) =>
  fetchWithCorsProxy<{ results: MangaHereSearchResult[] }>(MANGAHERE_API_BASE_URL, `${encodeURIComponent(query)}`);

export const getMangaHereInfo = (mangaId: string) =>
  fetchWithCorsProxy<MangaHereInfo>(MANGAHERE_API_BASE_URL, `info?id=${mangaId}`);

export const getMangaHereChapterPages = (chapterId: string) =>
  fetchWithCorsProxy<MangaHereReadResponse>(MANGAHERE_API_BASE_URL, `read?chapterId=${chapterId}`);
