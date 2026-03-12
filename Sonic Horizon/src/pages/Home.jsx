import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, ArrowRight, Sparkles, Shield, Zap, Music } from 'lucide-react';
import { getFallbackPoster } from '../utils/posters';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  useEffect(() => {
    async function fetchEvents() {
      try {
        const eventsRef = collection(db, 'events');
        const q = query(eventsRef, orderBy('eventDate', 'asc'), limit(6));
        const querySnapshot = await getDocs(q);
        const eventsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setEvents(eventsList);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.message || 'Failed to connect to the database.');
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  if (error) {
    return (
      <div className="py-20 text-center px-4">
        <div className="glass-card max-w-2xl mx-auto p-12 border-red-500/30 border">
          <h2 className="text-3xl font-bold text-red-400 mb-4">Database Connection Required</h2>
          <p className="text-lg text-text-muted mb-6">{error}</p>
        </div>
      </div>
    );
  }

  const scrollToEvents = () => {
    document.getElementById('events-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full flex flex-col gap-0 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-violet-600/30 rounded-full blur-[120px] animate-[pulse_6s_ease-in-out_infinite]"></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-pink-600/25 rounded-full blur-[120px] animate-[pulse_8s_ease-in-out_infinite_2s]"></div>
          <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] bg-cyan-500/20 rounded-full blur-[100px] animate-[pulse_7s_ease-in-out_infinite_1s]"></div>
        </div>
        {/* Background concert photo */}
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=3000&auto=format&fit=crop" className="w-full h-full object-cover opacity-20" alt="Concert" />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian-dark/40 via-transparent to-obsidian-dark"></div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-[-80px]">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/40 bg-violet-500/10 text-violet-300 mb-8 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
            </span>
            <span className="text-sm font-semibold uppercase tracking-widest">Live Tickets On Sale Now</span>
          </div>

          <h1 className="text-6xl sm:text-8xl md:text-[110px] font-black mb-6 tracking-tighter leading-[0.9]">
            <span className="text-white">Own</span>{' '}
            <span className="text-white">The</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-400 to-orange-400">Moment.</span>
          </h1>

          <p className="text-xl md:text-2xl text-zinc-400 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            The world's most exclusive ticketing platform. Underground raves, stadium tours, and everything in between.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button onClick={scrollToEvents} className="bg-gradient-to-r from-violet-600 via-pink-600 to-orange-500 hover:from-violet-500 hover:via-pink-500 hover:to-orange-400 text-white text-lg px-10 py-4 rounded-full font-bold transition-all shadow-[0_0_30px_rgba(139,92,246,0.5)] hover:shadow-[0_0_50px_rgba(236,72,153,0.7)] flex items-center gap-3 group w-full sm:w-auto justify-center">
              Explore Events <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <Link to="/discover" className="bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white text-lg px-10 py-4 rounded-full font-semibold transition-all backdrop-blur-md flex items-center gap-3 w-full sm:w-auto justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400" /> AI Discovery
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-8 mt-16 pt-8 border-t border-white/10">
            {[
              { label: 'Events Listed', value: '10,000+' },
              { label: 'Happy Fans', value: '500K+' },
              { label: 'Cities Covered', value: '200+' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">{stat.value}</div>
                <div className="text-sm text-zinc-500 mt-1 uppercase tracking-widest font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto w-full py-24">
        <div className="text-center mb-16">
          <span className="text-sm font-bold tracking-widest uppercase text-violet-400">Why Sonic Horizon</span>
          <h2 className="text-4xl sm:text-5xl font-black mt-3 text-white">Built for true fans</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: 'Verified Authenticity', desc: 'Every ticket is cryptographically secured to guarantee entry and permanently eliminate scalping and fraud.', color: 'violet', from: 'from-violet-600', glow: 'rgba(139,92,246,0.5)' },
            { icon: Sparkles, title: 'AI Recommendations', desc: 'Our specialized AI model analyzes your music taste to uncover life-changing events before they ever sell out.', color: 'pink', from: 'from-pink-600', glow: 'rgba(236,72,153,0.5)' },
            { icon: Zap, title: 'Instant Transfer', desc: "Can't make it? Seamlessly transfer your exclusive passes to friends in seconds with zero hidden fees.", color: 'cyan', from: 'from-cyan-600', glow: 'rgba(6,182,212,0.5)' },
          ].map(({ icon: Icon, title, desc, from, glow }) => (
            <div key={title} className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500 relative overflow-hidden hover:border-white/20">
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${from}/10 to-transparent`}></div>
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${from} to-transparent flex items-center justify-center mb-6 shadow-[0_0_20px_${glow}]`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
              <p className="text-zinc-500 leading-relaxed text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── EVENTS ── */}
      <section id="events-section" className="px-4 md:px-8 max-w-7xl mx-auto w-full pb-24 scroll-mt-24">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Music className="w-5 h-5 text-pink-400" />
              <span className="text-pink-400 font-bold tracking-widest uppercase text-sm">Now Trending</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white">
              Upcoming <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Events</span>
            </h2>
          </div>
          <Link to="/events" className="hidden sm:flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition-colors font-semibold group">
            View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="w-full flex justify-center items-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-violet-500"></div>
              <div className="animate-spin rounded-full h-16 w-16 border-l-2 border-r-2 border-pink-500 absolute top-0 left-0" style={{animationDirection:'reverse'}}></div>
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="glass-card p-16 text-center text-text-muted border-dashed border-2 border-white/10">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-violet-400 opacity-50" />
            <h3 className="text-2xl font-bold text-white mb-2">No Scheduled Events</h3>
            <p className="text-lg">Check back later!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, i) => {
              const gradients = [
                'from-violet-600/20 to-pink-600/5',
                'from-cyan-600/20 to-blue-600/5',
                'from-pink-600/20 to-orange-500/5',
              ];
              const borderColors = ['hover:border-violet-500/50', 'hover:border-cyan-500/50', 'hover:border-pink-500/50'];
              const glowColors = ['hover:shadow-[0_20px_60px_rgba(139,92,246,0.25)]', 'hover:shadow-[0_20px_60px_rgba(6,182,212,0.25)]', 'hover:shadow-[0_20px_60px_rgba(236,72,153,0.25)]'];
              const g = i % 3;
              return (
                <div key={event.id} className={`glass-card group hover:-translate-y-3 transition-all duration-500 border-white/10 ${borderColors[g]} ${glowColors[g]} flex flex-col`}>
                  {/* Image */}
                  <div className="h-72 relative overflow-hidden">
                    <img
                      src={event.imageUrl || getFallbackPoster(event.id)}
                      alt={event.artistName}
                      onError={(e) => { e.target.onerror = null; e.target.src = getFallbackPoster(event.id); }}
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                      style={{ objectPosition: '50% 15%' }}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${gradients[g]} opacity-70`}></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-dark via-obsidian-dark/20 to-transparent"></div>
                    {/* Price Badge */}
                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full text-white font-black text-sm border border-white/10 flex items-center gap-1 shadow-lg">
                      ₹{event.price?.toLocaleString('en-IN')}
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-2xl font-black text-white drop-shadow line-clamp-1">{event.artistName}</h3>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-grow">
                    <div className="space-y-2.5 mb-6 flex-grow">
                      <div className="flex items-center gap-2.5 text-zinc-400 text-sm">
                        <Calendar className="w-4 h-4 text-violet-400 flex-shrink-0" />
                        <span>{new Date(event.eventDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-400 text-sm">
                        <MapPin className="w-4 h-4 text-pink-400 flex-shrink-0" />
                        <span className="line-clamp-1">{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-400 text-sm">
                        <Ticket className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                        <span className={event.ticketsRemaining < 50 ? 'text-orange-400 font-bold' : ''}>
                          {event.ticketsRemaining?.toLocaleString()} / {event.ticketsTotal?.toLocaleString()} left
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/events/${event.id}`}
                      className="btn-primary w-full text-center py-3 rounded-xl"
                    >
                      Secure Pass
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── CTA NEWSLETTER ── */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto w-full pb-24">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Vivid gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-800 via-pink-700 to-orange-600 opacity-90"></div>
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1540039155732-61ee0e487198?q=80&w=2938&auto=format&fit=crop" className="w-full h-full object-cover mix-blend-overlay opacity-30" alt="" />
          </div>
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

          <div className="relative z-10 text-center p-12 md:p-20">
            <h2 className="text-4xl md:text-6xl font-black mb-4 text-white tracking-tighter">Never Miss a Beat.</h2>
            <p className="text-xl text-white/70 mb-10 max-w-xl mx-auto">Join 500,000+ fans who get early access to exclusive tickets, secret shows, and VIP experiences.</p>
            <form className="flex flex-col sm:flex-row gap-3 justify-center max-w-xl mx-auto" onSubmit={(e) => { e.preventDefault(); setNewsletterStatus('success'); }}>
              <input
                type="email"
                placeholder="Enter your email address"
                className="bg-white/20 border border-white/30 backdrop-blur-md rounded-full px-6 py-4 text-white placeholder:text-white/60 focus:outline-none focus:border-white w-full"
                required
              />
              <button type="submit" className="bg-white text-violet-700 hover:bg-zinc-100 font-black px-8 py-4 rounded-full whitespace-nowrap transition-all shadow-xl hover:shadow-2xl">
                {newsletterStatus === 'success' ? '✓ Subscribed!' : 'Get Early Access'}
              </button>
            </form>
          </div>
        </div>
      </section>

    </div>
  );
}
