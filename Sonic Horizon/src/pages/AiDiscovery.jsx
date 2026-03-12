import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Sparkles, MapPin, Calendar, Search, AlertCircle, Music, Flame, Star, Mic2, PlayCircle } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { getFallbackPoster } from '../utils/posters';

// FALLBACK concert images - always load, reliable Unsplash photos
const CONCERT_FALLBACKS = [
  "https://images.unsplash.com/photo-1540039155732-61ee0e487198?w=800&q=90",
  "https://images.unsplash.com/photo-1470229722913-7c092bce42f1?w=800&q=90",
  "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=90",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=90",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=90",
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=90",
  "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=90",
  "https://images.unsplash.com/photo-1493225457124-7662ac446ccb?w=800&q=90",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800&q=90",
  "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=90",
];

const getDeterministicFallback = (name) => {
  const seed = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return CONCERT_FALLBACKS[seed % CONCERT_FALLBACKS.length];
};

// Fetch real artist headshot - 3-layer fallback for reliability
async function fetchArtistImage(wikiSlug, artistName) {
  // Layer 1: TheAudioDB - FREE, no API key, real artist headshots
  try {
    const res = await fetch(
      `https://www.theaudiodb.com/api/v1/json/2/search.php?s=${encodeURIComponent(artistName)}`,
      { headers: { 'Accept': 'application/json' } }
    );
    if (res.ok) {
      const data = await res.json();
      const artist = data?.artists?.[0];
      // strArtistThumb is a proper close-up headshot photo
      if (artist?.strArtistThumb) return artist.strArtistThumb;
      if (artist?.strArtistFanart) return artist.strArtistFanart;
    }
  } catch { /* fall through */ }

  // Layer 2: Wikipedia thumbnail (works for very famous artists)
  if (wikiSlug) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSlug)}`,
        { headers: { 'Accept': 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data.thumbnail?.source) {
          return data.thumbnail.source.replace(/\/\d+px-/, '/800px-');
        }
      }
    } catch { /* fall through */ }
  }

  // Layer 3: Deterministic Unsplash concert photo - ALWAYS works
  return getDeterministicFallback(artistName);
}

export default function AiDiscovery() {
  const [prompt, setPrompt] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e, directPrompt = null) => {
    if (e) e.preventDefault();
    const queryToUse = directPrompt || prompt;
    if (!queryToUse.trim()) return;

    if (directPrompt) setPrompt(directPrompt);
    setLoading(true);
    setError('');
    setResults([]);

    try {
      if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here') {
        throw new Error("Gemini API connecting requires a valid key. Please add it to your .env.local file.");
      }

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
      
      // Inject current datetime context to strictly fetch future events
      const currentYear = new Date().getFullYear();
      const currentDate = new Date().toISOString().split('T')[0];
      
      const systemInstruction = `You are Sonic Horizon AI, an expert at finding global music concerts and upcoming festivals. 
        Today's date is ${currentDate}. You MUST ONLY return REAL events and real world artists/festivals that take place IN OR AFTER ${currentYear}. Do NOT hallucinate fake artist names. Use your knowledge to provide REAL upcoming events.
        The user will ask you for concert recommendations. 
        You MUST respond ONLY with a valid JSON array of objects, with no markdown formatting or backticks around the code (do not use \`\`\`json).
        Each object in the array must have exactly these keys:
        - "artistName" (string, REAL artist or festival name)
        - "artistWikiSlug" (string) -> The exact Wikipedia article title for this artist/festival (e.g. "Arijit_Singh", "Tomorrowland_(festival)", "Taylor_Swift"). Use underscores. This is CRITICAL for fetching their real photo.
        - "venue" (string, REAL venue)
        - "city" (string)
        - "eventDate" (string, format: YYYY-MM-DD) - MUST BE ${currentYear} OR LATER. It must be a future date!
        - "price" (number, a realistic ticket price in INR)
        - "context" (string, a short fun description of why this fits the prompt)
        Return maximum 15 results spread across different artists, venues and dates.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: queryToUse,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      let jsonText = response.text;
      
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\n?/, '').replace(/\n?```$/, '');
      }

      let parsedResults;
      try {
        parsedResults = JSON.parse(jsonText.trim());
      } catch {
         throw new Error("AI did not return a pure JSON array.");
      }
      
      if (Array.isArray(parsedResults)) {
        // Fetch real artist photos in parallel using Wikipedia REST API
        const processedResults = await Promise.all(
          parsedResults.map(async (event) => {
            const imageUrl = await fetchArtistImage(event.artistWikiSlug, event.artistName);
            return { ...event, imageUrl };
          })
        );
        
        // Save these newly discovered REAL events to our Firebase DB so they show up everywhere
        const eventsRef = collection(db, 'events');
        for (const event of processedResults) {
          try {
            await addDoc(eventsRef, {
              artistName: event.artistName,
              eventDate: event.eventDate,
              venue: `${event.venue}, ${event.city}`,
              ticketsTotal: 5000,
              ticketsRemaining: Math.floor(Math.random() * 1000) + 100,
              price: event.price,
              imageUrl: event.imageUrl,
              createdAt: new Date().toISOString(),
              createdBy: 'ai-discovery'
            });
          } catch (dbErr) {
            console.warn("Could not save to DB:", dbErr);
          }
        }
        
        setResults(processedResults);
      } else {
        throw new Error("AI did not return an array.");
      }

    } catch (err) {
      console.error("AI Error:", err);
      if (err.message.includes('API')) {
         setError(err.message);
      } else {
         setError("AI response could not be parsed. Please try a different prompt.");
      }
    } finally {
      setLoading(false);
    }
  };

  const suggestionGroups = [
    {
      label: "🌍 Global",
      color: "border-violet-500/30 hover:border-violet-400/60 hover:bg-violet-500/10 text-violet-300",
      items: [
        { text: "Upcoming EDM festivals in Miami", icon: <Flame className="w-4 h-4 text-orange-400" /> },
        { text: "Jazz concerts in New York", icon: <Music className="w-4 h-4 text-blue-400" /> },
        { text: "K-Pop tours in Seoul", icon: <Star className="w-4 h-4 text-pink-400" /> },
        { text: "Underground Rap in London", icon: <Mic2 className="w-4 h-4 text-purple-400" /> },
      ]
    },
    {
      label: "🇮🇳 Indian Film Industries",
      color: "border-orange-500/30 hover:border-orange-400/60 hover:bg-orange-500/10 text-orange-300",
      items: [
        { text: "Bollywood live concerts in India 2026", icon: <span className="text-base">🎬</span> },
        { text: "Kollywood Tamil music concerts in Chennai 2026", icon: <span className="text-base">🎵</span> },
        { text: "Tollywood Telugu music events in Hyderabad 2026", icon: <span className="text-base">🎤</span> },
        { text: "Sandalwood Kannada music concerts in Bangalore 2026", icon: <span className="text-base">🌿</span> },
        { text: "Malayalam film music concerts in Kerala 2026", icon: <span className="text-base">🌊</span> },
        { text: "Arijit Singh or Shreya Ghoshal live shows India 2026", icon: <Star className="w-4 h-4 text-yellow-400" /> },
        { text: "Indian music festivals 2026", icon: <Flame className="w-4 h-4 text-red-400" /> },
        { text: "Indie music concerts in Bangalore 2026", icon: <Music className="w-4 h-4 text-cyan-400" /> },
      ]
    }
  ];

  return (
    <div className="py-12 px-4 space-y-12 relative min-h-[80vh]">
      {/* Decorative background elements */}
      <div className="text-center max-w-4xl mx-auto relative z-10 animate-fade-in mt-12">
        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight leading-none text-white flex flex-col items-center justify-center gap-2">
          <span>AI Curator.</span>
        </h1>
        <p className="text-xl md:text-2xl text-zinc-400 font-light max-w-2xl mx-auto">
          Describe your vibe, genre, or city. We'll scan the globe and build you a personalized festival lineup.
        </p>
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <form onSubmit={handleSearch} className="relative group">
          <div className="relative flex bg-[#1a1a1a] p-2 rounded-full items-center border border-white/20 focus-within:border-white transition-colors">
             <div className="pl-4">
               <Search className={`w-6 h-6 ${loading ? 'text-zinc-300 animate-spin' : 'text-zinc-500'}`} />
             </div>
             <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-transparent text-lg md:text-xl text-white px-4 py-3 focus:outline-none placeholder:text-zinc-500 font-light"
                placeholder="e.g. Major rock anthems in Tokyo this summer..."
             />
             <button 
                type="submit" 
                disabled={loading}
                className="bg-white hover:bg-zinc-200 text-black flex-shrink-0 rounded-full px-8 py-4 flex items-center gap-2 font-bold transition-all"
             >
               {loading ? (
                 <span className="hidden sm:inline">Scanning...</span>
               ) : (
                 <>
                  <Sparkles className="w-5 h-5" />
                  <span className="hidden sm:inline">Discover</span>
                 </>
               )}
             </button>
          </div>
        </form>
        
        <div className="mt-8 space-y-5">
          {suggestionGroups.map((group) => (
            <div key={group.label}>
              <p className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-3 text-center">{group.label}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {group.items.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSearch(null, s.text)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border bg-white/5 transition-all text-sm backdrop-blur-md hover:scale-105 active:scale-95 ${group.color}`}
                  >
                    {s.icon} {s.text}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="glass-card max-w-2xl mx-auto mt-12 p-8 text-center border-l-4 border-red-500 relative z-10 transition-all duration-300">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500 animate-bounce" />
          <h2 className="text-2xl font-black text-red-400 mb-2 tracking-tight">Transmission Failed</h2>
          <p className="text-lg text-text-muted">{error}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="relative z-10 mt-16 animate-fade-in">
          <div className="flex items-center mb-10 gap-4">
            <h2 className="text-3xl md:text-5xl font-black text-white flex-shrink-0 tracking-tighter">Your Lineup</h2>
            <div className="h-px bg-white/20 flex-1"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map((event, idx) => (
              <div key={idx} className="group relative rounded-2xl overflow-hidden bg-[#111111] border border-white/10 hover:border-violet-500/50 hover:shadow-[0_20px_60px_rgba(139,92,246,0.2)] transition-all duration-300 flex flex-col h-full cursor-pointer">
                {/* Image Header */}
                <div className="h-72 w-full relative overflow-hidden flex-shrink-0 bg-gradient-to-br from-violet-900/60 via-pink-900/40 to-cyan-900/50">
                  <img 
                    src={event.imageUrl} 
                    alt={event.artistName} 
                    onError={(e) => { 
                      e.target.onerror = null; 
                      e.target.src = getDeterministicFallback(event.artistName);
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    style={{ objectPosition: '50% 15%' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/10 to-transparent z-10"></div>
                  
                  <div className="absolute top-4 right-4 z-20 bg-violet-600 text-white px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-violet-900/50">
                    <Sparkles className="w-3 h-3" /> AI MATCH
                  </div>
                  
                  <div className="absolute bottom-4 left-4 z-20 pr-6">
                    <h3 className="text-3xl font-black text-white leading-tight drop-shadow-lg [text-shadow:0_2px_8px_rgba(0,0,0,0.9)]">{event.artistName}</h3>
                  </div>
                </div>
                
                {/* Content Body */}
                <div className="p-6 flex flex-col flex-1">
                  {/* Context Badge */}
                  <div className="mb-5 inline-block text-zinc-400 text-sm font-medium self-start italic">
                    "{event.context}"
                  </div>
                  
                  <div className="space-y-3 text-zinc-500 mb-8 flex-1 text-sm">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 flex-shrink-0" />
                      <div>
                        <span className="font-medium text-zinc-300">
                          {new Date(event.eventDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <div>
                        <span className="font-medium text-zinc-300 line-clamp-1">{event.venue}, {event.city}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-end mt-auto pt-5 border-t border-white/5 group-hover:border-white/20 transition-colors">
                     <div>
                       <p className="text-xs text-zinc-500 mb-1">Starting from</p>
                       <div className="text-3xl font-black text-white">₹{event.price.toLocaleString('en-IN')}</div>
                     </div>
                     <button className="bg-white hover:bg-zinc-200 text-black px-6 py-3 rounded-xl font-bold transition-colors">
                       Secure Pass
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
