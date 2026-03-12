import React, { useEffect, useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Activity, IndianRupee, PlusCircle, Users, Image as ImageIcon, Calendar as CalendarIcon, MapPin, Tag, QrCode, Ticket } from 'lucide-react';
import { getFallbackPoster } from '../utils/posters';
export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const [metrics, setMetrics] = useState({ totalSold: 0, revenue: 0 });
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({
    artistName: '',
    eventDate: '',
    venue: '',
    ticketsTotal: '',
    price: '',
    imageUrl: ''
  });
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Mock metrics
        await new Promise(resolve => setTimeout(resolve, 500));
        setMetrics({ totalSold: 1450, revenue: 125000 });

        // Mock recent sales
        setRecentSales([
          { id: '1', artistName: 'The Neon Shadows', userId: 'mockuser', purchaseDate: new Date().toISOString(), qrCodeMock: 'VIBE-A1B2C3D4' },
          { id: '2', artistName: 'Synthwave Symphony', userId: 'mockuser2', purchaseDate: new Date().toISOString(), qrCodeMock: 'VIBE-E5F6G7H8' }
        ]);
      } catch (err) {
        console.error("Error fetching admin data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [formStatus]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormStatus({ type: '', message: '' });

    try {
      const parsedTotal = parseInt(formData.ticketsTotal, 10);
      const newEvent = {
        artistName: formData.artistName,
        eventDate: formData.eventDate,
        venue: formData.venue,
        ticketsTotal: parsedTotal,
        ticketsRemaining: parsedTotal,
        price: parseFloat(formData.price),
        imageUrl: formData.imageUrl,
        createdAt: new Date().toISOString(),
        createdBy: currentUser?.uid || 'unknown'
      };

      await addDoc(collection(db, 'events'), newEvent);

      setFormStatus({ type: 'success', message: 'Event successfully created in Firebase!' });
      setFormData({ artistName: '', eventDate: '', venue: '', ticketsTotal: '', price: '', imageUrl: '' });
    } catch (err) {
      console.error(err);
      setFormStatus({ type: 'error', message: 'Failed to create event: ' + err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex-1 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-electric-purple"></div></div>;
  }

  return (
    <div className="py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Activity className="w-8 h-8 text-electric-purple" />
          Admin Dashboard
        </h1>
        <p className="text-text-muted mt-2">Manage events and track ticketing metrics in real-time.</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 flex items-center gap-6 border-l-4 border-electric-purple">
          <div className="p-4 bg-electric-purple/20 rounded-xl">
            <Tag className="w-8 h-8 text-electric-purple" />
          </div>
          <div>
            <p className="text-text-muted font-medium mb-1">Total Tickets Sold</p>
            <h3 className="text-4xl font-black text-text-crisp">{metrics.totalSold}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-6 border-l-4 border-cyan-glow">
          <div className="p-4 bg-cyan-glow/20 rounded-xl">
            <IndianRupee className="w-8 h-8 text-cyan-glow" />
          </div>
          <div>
            <p className="text-text-muted font-medium mb-1">Total Revenue</p>
            <h3 className="text-4xl font-black text-text-crisp">₹{metrics.revenue.toLocaleString()}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create Event Form */}
        <div className="glass-card p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <PlusCircle className="text-electric-purple" />
            Create New Event
          </h2>
          
          {formStatus.message && (
            <div className={`p-3 rounded-lg mb-6 text-sm ${formStatus.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
              {formStatus.message}
            </div>
          )}

          <form onSubmit={handleCreateEvent} className="space-y-5">
            <div>
              <label className="block text-sm text-text-muted mb-1">Artist / Event Name</label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                <input required type="text" value={formData.artistName} onChange={e => setFormData({...formData, artistName: e.target.value})} className="input-field w-full pl-10" placeholder="e.g. The Midnight" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-muted mb-1">Date</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input required type="datetime-local" value={formData.eventDate} onChange={e => setFormData({...formData, eventDate: e.target.value})} className="input-field w-full pl-10" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-text-muted mb-1">Venue</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input required type="text" value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} className="input-field w-full pl-10" placeholder="Stadium Name" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-muted mb-1">Total Tickets</label>
                <div className="relative">
                  <Ticket className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input required type="number" min="1" value={formData.ticketsTotal} onChange={e => setFormData({...formData, ticketsTotal: e.target.value})} className="input-field w-full pl-10" placeholder="5000" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-text-muted mb-1">Ticket Price (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="input-field w-full pl-10" placeholder="999" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-muted mb-1">Image URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="input-field w-full pl-10" placeholder="https://..." />
              </div>
            </div>

            <button disabled={isSubmitting} type="submit" className="btn-primary w-full mt-4">
              {isSubmitting ? 'Creating Event...' : 'Publish Event'}
            </button>
          </form>
        </div>

        {/* Recent Sales List */}
        <div className="glass-card p-6 h-fit bg-obsidian-light/30 border-white/5">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <QrCode className="text-cyan-glow" />
            Recent Ticket Sales
          </h2>
          
          <div className="space-y-4 text-sm">
            {recentSales.length === 0 ? (
              <p className="text-text-muted text-center py-4">No recent sales to display.</p>
            ) : (
              recentSales.map(sale => (
                <div key={sale.id} className="flex justify-between items-center p-4 bg-obsidian-dark/50 rounded-lg border border-white/5 hover:border-cyan-glow/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <img src={getFallbackPoster(sale.id)} alt="Poster" className="w-12 h-12 rounded object-cover shadow border border-white/10" />
                    <div>
                      <p className="font-bold text-text-crisp">{sale.artistName}</p>
                      <p className="text-text-muted text-xs mt-1">{sale.userId.substring(0,8)}... - {new Date(sale.purchaseDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-block px-2 py-1 bg-cyan-glow/10 text-cyan-glow rounded font-mono text-xs">
                      {sale.qrCodeMock}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
