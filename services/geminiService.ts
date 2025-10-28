
import { GoogleGenAI, Type } from "@google/genai";
import type { WatchedMovie, Movie } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const movieDetailsSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "The official title of the movie." },
    year: { type: Type.STRING, description: "The release year of the movie." },
    synopsis: { type: Type.STRING, description: "A brief, 2-3 sentence synopsis of the movie." },
    posterUrl: { type: Type.STRING, description: "A direct URL to a high-quality movie poster image." },
    trailerUrl: { type: Type.STRING, description: "A URL to the movie's official trailer, preferably on YouTube." },
    infoUrl: { type: Type.STRING, description: "A URL to a page with more information about the movie, like IMDb or TMDb." },
  },
  required: ["title", "year", "synopsis", "posterUrl", "trailerUrl", "infoUrl"],
};

export const getMovieDetails = async (title: string): Promise<Omit<Movie, 'id'>> => {
  const prompt = `Based on the user-provided title "${title}", find the official movie title, release year, a brief synopsis (2-3 sentences), a URL for a high-quality poster image, a YouTube URL for the official trailer, and a URL for more information (like IMDb or TMDb). Ensure the poster URL is a direct link to an image file (e.g., .jpg, .png).`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: movieDetailsSchema,
    },
  });

  const parsed = JSON.parse(response.text);
  return parsed;
};

const movieSuggestionsSchema = {
    type: Type.ARRAY,
    items: movieDetailsSchema,
};

export const getMovieSuggestions = async (watched: WatchedMovie[], vetoed: Movie[]): Promise<Omit<Movie, 'id'>[]> => {
  const watchedList = watched.length > 0
    ? watched.map(m => `- ${m.title} (${m.year}): Rated ${m.rating}/5`).join('\n')
    : 'None yet.';

  const vetoedList = vetoed.length > 0
    ? vetoed.map(m => `- ${m.title} (${m.year})`).join('\n')
    : 'None yet.';

  const prompt = `
    You are an expert movie recommender for a group of friends who love "bad movies" and "cult classics".
    Based on their watch history and ratings, suggest 3 new movies they might enjoy.

    Their watch history (title, year, rating out of 5):
    ${watchedList}

    Movies they have already vetoed and should not be suggested again:
    ${vetoedList}

    Please provide 3 new, distinct suggestions that are not in the watched or vetoed lists. For each suggestion, provide the title, release year, a brief synopsis (2-3 sentences), a direct URL to a high-quality poster image, a YouTube URL for the official trailer, and a URL for more information (like IMDb or TMDb).
    `;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: movieSuggestionsSchema,
    },
  });
  
  const parsed = JSON.parse(response.text);
  return parsed;
};