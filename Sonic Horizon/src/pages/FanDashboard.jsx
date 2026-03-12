import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { QrCode, Ticket as TicketIcon, Calendar, MapPin } from 'lucide-react';
import { getFallbackPoster } from '../utils/posters';
export default function FanDashboard() {
  const { currentUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyTickets() {
      if (!currentUser) return;
      try {
        const q = query(collection(db, 'tickets'), where('userId', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        const ticketsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort client-side to avoid index requirement
        ticketsList.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
        setTickets(ticketsList);
      } catch (err) {
        console.error("Error fetching tickets:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchMyTickets();
  }, [currentUser]);

  if (loading) {
    return <div className="flex-1 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-glow"></div></div>;
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <TicketIcon className="w-8 h-8 text-cyan-glow" />
          My Tickets
        </h1>
        <p className="text-text-muted mt-2">Manage your purchased passes and QR codes here.</p>
      </div>

      {tickets.length === 0 ? (
        <div className="glass-card p-12 text-center text-text-muted">
          <p className="text-xl">You haven't purchased any tickets yet.</p>
          <a href="/" className="inline-block mt-4 btn-cyan">Browse Events</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tickets.map(ticket => (
            <div key={ticket.id} className="glass-card flex border-l-4 border-l-cyan-glow overflow-hidden hover:scale-[1.02] transition-transform shadow-xl">
              <div className="w-32 hidden sm:block h-full relative border-r border-white/5 bg-obsidian-dark flex-shrink-0">
                <img src={getFallbackPoster(ticket.eventId)} alt="Poster" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-obsidian-light/80"></div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-text-crisp mb-2">{ticket.artistName}</h3>
                  <div className="flex items-center gap-2 text-text-muted text-sm mb-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(ticket.eventDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2 text-text-muted text-sm">
                    <MapPin className="w-4 h-4" />
                    {ticket.venue}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 text-xs text-text-muted">
                  Purchased on: {new Date(ticket.purchaseDate).toLocaleString()}
                </div>
              </div>
              <div className="w-32 bg-obsidian-light/50 flex flex-col items-center justify-center p-4 border-l border-white/10 border-dashed">
                <QrCode className="w-16 h-16 text-cyan-glow mb-2" />
                <span className="text-xs font-mono text-center break-all">{ticket.qrCodeMock}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
