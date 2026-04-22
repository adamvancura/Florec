import { useState, useEffect } from 'react';
import { X, Trash2, Trophy, User, Plus, Minus, Save } from 'lucide-react';

function HracDetail({ hrac, tym, zavrit, onHracSmazan, onHracUpraven }) {
  const [jmeno, setJmeno] = useState(hrac.jmeno);
  const [vek, setVek] = useState(hrac.vek);
  const [goly, setGoly] = useState(hrac.goly);
  const [ukladam, setUkladam] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const ulozitZmeny = async () => {
    setUkladam(true);
    try {
      const res = await fetch(`http://localhost:5000/api/hraci/${hrac.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jmeno: jmeno,
          vek: parseInt(vek),
          goly: parseInt(goly) 
        })
      });

      if (res.ok) {
        if (onHracUpraven) onHracUpraven();
        alert("údaje hráče byly úspěšně upraveny");
        setUkladam(false);
      }
    } 
    
    catch (err) {
      console.error("chyba při ukládání:", err);
      setUkladam(false);
    }
  };

  const smazatHrace = async () => {
    if (window.confirm(`opravdu chceš smazat hráče ${hrac.jmeno}?`)) {
      try {
        const res = await fetch(`http://localhost:5000/api/hraci/${hrac.id}`, { method: 'DELETE' });
        if (res.ok) {
          if (onHracSmazan) onHracSmazan();
          zavrit();
        }
      } catch (err) { console.error(err); }
    }
  };

  const zmeneno = jmeno !== hrac.jmeno || parseInt(vek) !== hrac.vek || parseInt(goly) !== hrac.goly;

  if (!hrac || !tym) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={zavrit}>
      <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        
        <div className="h-32 relative" style={{ backgroundColor: tym.barva_hlavni }}>
          <button onClick={zavrit} className="absolute top-6 right-6 text-white bg-black/20 hover:bg-black/40 rounded-full w-10 h-10 flex items-center justify-center transition-all hover:rotate-90">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="px-10 pb-10 relative text-center -mt-16">
          <img 
            src={hrac.fotka_url || `https://ui-avatars.com/api/?size=256&background=cbd5e1&color=64748b&bold=true&name=${jmeno.replace(' ', '+')}`} 
            className="w-32 h-32 rounded-full border-8 border-white shadow-lg object-cover mx-auto bg-white" 
            alt={jmeno}
          />
          
          <div className="mt-4 mb-1 px-4">
            <input 
              type="text" 
              value={jmeno} 
              onChange={(e) => setJmeno(e.target.value)}
              className="w-full text-center text-2xl font-black text-slate-900 uppercase italic tracking-tight outline-none focus:ring-2 focus:ring-slate-100 rounded-xl p-1 transition-all"
            />
          </div>
          
          <p className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-8">
            {tym.nazev} • {hrac.pozice}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8 text-left">
            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 group focus-within:border-slate-300 transition-colors">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <User className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">Věk</span>
              </div>
              <input 
                type="number" 
                value={vek} 
                onChange={(e) => setVek(e.target.value)}
                className="w-full bg-transparent text-2xl font-bold text-slate-800 outline-none"
              />
            </div>

            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 focus-within:border-slate-300 transition-colors">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Trophy className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">Góly</span>
              </div>
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setGoly(Math.max(0, parseInt(goly) - 1))} 
                  className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input 
                  type="number" 
                  value={goly} 
                  onChange={(e) => setGoly(e.target.value)}
                  className="w-12 bg-transparent text-2xl font-black text-center outline-none"
                  style={{ color: tym.barva_hlavni }}
                />
                <button 
                  onClick={() => setGoly(parseInt(goly) + 1)} // Opraveno zde (bylo setNoseGoly)
                  className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {zmeneno && (
              <button 
                onClick={ulozitZmeny}
                disabled={ukladam}
                className="flex items-center justify-center gap-2 w-full py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200 animate-in slide-in-from-bottom-2"
              >
                <Save className="w-5 h-5" /> 
                {ukladam ? 'ukládám...' : 'uložit všechny změny'}
              </button>
            )}

            <button 
              onClick={smazatHrace}
              className="flex items-center justify-center gap-3 w-full py-4 bg-red-50 text-red-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-red-600 hover:text-white transition-all group"
            >
              <Trash2 className="w-4 h-4 group-hover:animate-bounce" />
              Smazat hráče z databáze
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HracDetail;