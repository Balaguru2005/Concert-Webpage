import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, runTransaction, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, Users, AlertCircle } from 'lucide-react';
import { getFallbackPoster } from '../utils/posters';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchEventDetails() {
      try {
        const docRef = doc(db, 'events', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setEvent({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError('Event not found');
        }
      } catch (err) {
        console.error("Error fetching event:", err);
        setError('Failed to load event details');
      } finally {
        setLoading(false);
      }
    }
    
    fetchEventDetails();
  }, [id]);

  const handleBuyTicket = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    setPurchasing(true);
    setError('');
    setSuccess('');

    try {
      const eventRef = doc(db, 'events', event.id);
      
      await runTransaction(db, async (transaction) => {
        const eventDoc = await transaction.get(eventRef);
        if (!eventDoc.exists()) {
          throw new Error("Event does not exist!");
        }

        const newTicketsRemaining = eventDoc.data().ticketsRemaining - 1;
        if (newTicketsRemaining < 0) {
          throw new Error("Tickets are sold out!");
        }

        transaction.update(eventRef, { ticketsRemaining: newTicketsRemaining });
        
        const ticketRef = doc(collection(db, 'tickets'));
        transaction.set(ticketRef, {
          eventId: event.id,
          artistName: event.artistName,
          eventDate: event.eventDate,
          venue: event.venue,
          userId: currentUser.uid,
          purchaseDate: new Date().toISOString(),
          qrCodeMock: 'VIBE-' + Math.random().toString(36).substring(2, 10).toUpperCase()
        });
      });

      setEvent(prev => ({ ...prev, ticketsRemaining: prev.ticketsRemaining - 1 }));
      setSuccess('Ticket purchased successfully! Check your dashboard.');
    } catch (err) {
      console.error("Transaction failed: ", err);
      setError(err.message || 'Failed to complete purchase.');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-electric-purple"></div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="glass-card max-w-2xl mx-auto mt-12 p-8 text-center text-red-400">
        <AlertCircle className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">{error}</h2>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="bg-[#111111] overflow-hidden rounded-3xl border border-white/10">
        <div className="h-64 sm:h-[500px] w-full bg-zinc-900 relative">
          <img src={event.imageUrl || getFallbackPoster(event.id)} alt={event.artistName} onError={(e) => { e.target.onerror = null; e.target.src = getFallbackPoster(event.id); }} className="w-full h-full object-cover object-top" style={{ objectPosition: '50% 15%' }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent opacity-90"></div>
          <div className="absolute bottom-8 left-8 right-8">
            <h1 className="text-4xl sm:text-7xl font-black text-white mb-2 tracking-tighter">{event.artistName}</h1>
          </div>
        </div>

        <div className="p-8 sm:p-12 flex flex-col md:flex-row gap-12">
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-4 text-xl text-zinc-300">
              <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center flex-shrink-0">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="font-medium">{new Date(event.eventDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-4 text-xl text-zinc-300">
              <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <span className="font-medium">{event.venue}</span>
            </div>
            <div className="flex items-center gap-4 text-xl text-zinc-300">
              <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <span className="font-medium text-white">{event.ticketsRemaining}</span> \/ <span className="text-zinc-500">{event.ticketsTotal} passes remaining</span>
            </div>
          </div>

          <div className="md:w-[350px] bg-black p-8 rounded-2xl border border-white/10 sticky top-28 h-fit">
            <div className="text-center mb-8">
              <span className="text-sm border-b border-white/10 pb-3 mb-4 block text-zinc-500 uppercase tracking-widest font-bold">General Admission</span>
              <div className="text-6xl font-black text-white">₹{event.price.toLocaleString('en-IN')}</div>
            </div>

            {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-xl text-sm mb-4 text-center font-medium border border-red-500/20">{error}</div>}
            {success && <div className="bg-green-500/10 text-green-400 p-3 rounded-xl text-sm mb-4 text-center font-medium border border-green-500/20">{success}</div>}

            <button 
              onClick={handleBuyTicket} 
              disabled={purchasing || event.ticketsRemaining <= 0 || success}
              className={`w-full py-5 rounded-full font-bold text-lg transition-all ${event.ticketsRemaining <= 0 || success ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700' : 'bg-white hover:bg-zinc-200 text-black'}`}
            >
              {purchasing ? 'Processing...' : success ? 'Purchased' : event.ticketsRemaining <= 0 ? 'Sold Out' : 'Secure Pass Now'}
            </button>
            {!currentUser && <p className="text-xs text-center text-zinc-500 mt-4 font-medium uppercase tracking-widest">Sign in required</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
