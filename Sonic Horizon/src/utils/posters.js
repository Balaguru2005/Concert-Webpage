export const FALLBACK_POSTERS = [
  "https://images.unsplash.com/photo-1540039155732-61ee0e487198?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1470229722913-7c092bce42f1?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493225457124-7662ac446ccb?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=90&auto=format&fit=crop",
];

export const getFallbackPoster = (idStr) => {
  if (!idStr) return FALLBACK_POSTERS[Math.floor(Math.random() * FALLBACK_POSTERS.length)];
  let charSum = 0;
  for (let i = 0; i < idStr.length; i++) {
    charSum += idStr.charCodeAt(i);
  }
  return FALLBACK_POSTERS[charSum % FALLBACK_POSTERS.length];
};
