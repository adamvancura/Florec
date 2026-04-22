import React, { useState } from 'react';
import { PlusCircle, UserPlus, X, CheckCircle2 } from 'lucide-react';

function AdminSekce({ tymy, onHracPridan }) {
  const [otevreno, setOtevreno] = useState(false);
  const [uspech, setUspech] = useState(false);
  const [form, setForm] = useState({
    jmeno: '',
    pozice: 'útočník',
    vek: '',
    goly: 0,
    tym_id: '',
    fotka_url: '',
    popis: ''
  });

  const odeslat = async (e) => {
    e.preventDefault();
    if (!form.tym_id) return;

    try {
      const response = await fetch('http://localhost:5000/api/hraci', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (response.ok) {
        setUspech(true);
        setForm({ jmeno: '', pozice: 'útočník', vek: '', goly: 0, tym_id: '', fotka_url: '', popis: '' });
        if (onHracPridan) onHracPridan();
      }
    } catch (err) {
      console.error('chyba odesílání:', err);
    }
  };

  const zavritVse = () => {
    setUspech(false);
    setOtevreno(false);
  };

  // verze pro ZAVŘENÝ stav
  if (!otevreno) {
    return (
      <div className="flex justify-center mt-12 mb-12"> {/* sníženo mb z 32 na 12 */}
        <button 
          onClick={() => setOtevreno(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-2xl hover:scale-105 active:scale-95"
        >
          <PlusCircle className="w-6 h-6" /> Přidat nového hráče
        </button>
      </div>
    );
  }

  // verze pro OTEVŘENÝ stav
  return (
    <div className="max-w-3xl mx-auto bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 mt-12 mb-24 relative animate-in fade-in zoom-in duration-300 overflow-hidden">
      
      {/* zelený překryv při úspěchu */}
      {uspech && (
        <div className="absolute inset-0 bg-emerald-500 z-50 flex flex-col items-center justify-center text-white animate-in fade-in duration-500 p-8 text-center">
          <CheckCircle2 className="w-24 h-24 mb-6 animate-bounce" />
          <h3 className="text-4xl font-black uppercase italic leading-none">Hráč úspěšně<br/>přidán!</h3>
          <button 
            onClick={zavritVse}
            className="mt-10 bg-white text-emerald-600 px-12 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-xl active:scale-95"
          >
            Pokračovat
          </button>
        </div>
      )}

      <button 
        onClick={() => setOtevreno(false)} 
        className="absolute top-8 right-8 text-slate-300 hover:text-red-500 transition-colors"
      >
        <X className="w-8 h-8" />
      </button>

      <h2 className="text-4xl font-black mb-10 uppercase italic flex items-center gap-4 text-slate-900">
        <UserPlus className="text-red-500 w-10 h-10" /> Přidání hráče
      </h2>

      <form onSubmit={odeslat} className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
        <div className="md:col-span-2">
          <label className="block text-xs font-black uppercase text-slate-400 mb-3 tracking-widest">Celé jméno</label>
          <input 
            required 
            type="text" 
            value={form.jmeno} 
            onChange={e => setForm({...form, jmeno: e.target.value})} 
            className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-slate-800 transition-all placeholder:text-slate-300" 
            placeholder="např. Filip Langer" 
          />
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-black uppercase text-slate-400 mb-1 tracking-widest">Tým</label>
          <select 
            required 
            value={form.tym_id} 
            onChange={e => setForm({...form, tym_id: e.target.value})} 
            className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-slate-800 cursor-pointer"
          >
            <option value="">Vyberte klub...</option>
            {tymy && tymy.map(t => <option key={t.id} value={t.id}>{t.nazev}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-black uppercase text-slate-400 mb-1 tracking-widest">Pozice</label>
          <select 
            value={form.pozice} 
            onChange={e => setForm({...form, pozice: e.target.value})} 
            className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-slate-800 cursor-pointer"
          >
            <option value="brankář">Brankář</option>
            <option value="obránce">Obránce</option>
            <option value="útočník">Útočník</option>
          </select>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-black uppercase text-slate-400 mb-1 tracking-widest">Věk</label>
          <input 
            required 
            type="number" 
            value={form.vek} 
            onChange={e => setForm({...form, vek: e.target.value})} 
            className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-slate-800" 
          />
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-black uppercase text-slate-400 mb-1 tracking-widest">Počet gólů</label>
          <input 
            type="number" 
            value={form.goly} 
            onChange={e => setForm({...form, goly: e.target.value})} 
            className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-slate-800" 
          />
        </div>

        <div className="md:col-span-2 pt-6">
          <button 
            type="submit" 
            className="bg-red-600 text-white w-full py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-xl active:scale-95"
          >
            Uložit hráče do databáze
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminSekce;