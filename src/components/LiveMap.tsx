import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface LiveMapProps {
  location?: string;
  title?: string;
  height?: string;
}

export default function LiveMap({ location = "Algiers, Algeria", title = "Unit Tracking", height = "300px" }: LiveMapProps) {
  // We use a Google Maps embed iframe. For a real app, you'd use a real API key.
  // This uses the "embed" API which is free for simple use cases.
  const encodedLocation = encodeURIComponent(location);
  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY_HERE&q=${encodedLocation}&zoom=14`;
  
  // Since we don't have an API key, we'll use a standard search iframe as a placeholder
  const placeholderUrl = `https://maps.google.com/maps?q=${encodedLocation}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="relative group overflow-hidden rounded-[32px] border border-white/10 shadow-2xl">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-4 py-2 bg-slate-900/80 backdrop-blur-md rounded-full border border-white/10">
        <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
        <span className="text-[10px] font-black text-white uppercase tracking-widest">{title}</span>
      </div>
      
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2 p-3 bg-cyan-500 rounded-2xl shadow-xl shadow-cyan-500/20 text-slate-950 hover:scale-110 transition-all cursor-pointer">
        <Navigation size={20} />
      </div>

      <iframe
        title="Live Map"
        width="100%"
        height={height}
        style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(0.9)' }}
        src={placeholderUrl}
        allowFullScreen
      />
      
      <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-[32px] shadow-inner" />
    </div>
  );
}
