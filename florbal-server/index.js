const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Povolení aby frontend mohl mluvit s backendem
app.use(cors());
app.use(express.json());

// Připojení k Supabase pomocí údajů ze souboru .env
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

//API endpointy
// 1. Získání všech týmů
app.get('/api/tymy', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tymy')
            .select('*')
            .order('id');
        
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ chyba: error.message });
    }
});

// 2. Získání hráčů pro konkrétní tým
app.get('/api/hraci/:tymId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('hraci')
            .select('*')
            .eq('tym_id', req.params.tymId)
            .order('id');
        
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ chyba: error.message });
    }
});

// 3. Přidání nového hráče
app.post('/api/hraci', async (req, res) => {
    const { jmeno, pozice, tym_id, vek, goly } = req.body;
    
    try {
        const { data, error } = await supabase
            .from('hraci')
            .insert([{ 
                jmeno, 
                pozice, 
                tym_id, 
                vek: vek || 20, 
                goly: goly || 0 
            }]);

        if (error) throw error;
        res.status(201).json({ zprava: "Hráč byl úspěšně přidán" });
    } catch (error) {
        res.status(500).json({ chyba: error.message });
    }
});



// 4. endpoint - smazání hráče
app.delete('/api/hraci/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('hraci')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.status(200).json({ message: 'hráč byl smazán' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// 5. endpoint - úprava statistik hráče (gólů)
app.put('/api/hraci/:id', async (req, res) => {
  const { id } = req.params;
  const { jmeno, vek, goly } = req.body; // přijímáme všechna data

  try {
    const { data, error } = await supabase
      .from('hraci')
      .update({ 
        jmeno: jmeno, 
        vek: parseInt(vek), 
        goly: parseInt(goly) 
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Kontrolní výpis při spuštění
app.listen(PORT, () => {
    console.log(`Server úspěšně běží!`);
    console.log(`Adresa backendu: http://localhost:${PORT}`);
    console.log(`Tip: Pokud teď v prohlížeči vidíš "Připojování...", stačí stránku obnovit (F5).`);
});