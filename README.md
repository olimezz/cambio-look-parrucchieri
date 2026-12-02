# Cambio Look Parrucchieri — Sito Ufficiale (Modena)

Progetto web sartoriale **Mobile-First** progettato per **Cambio Look Parrucchieri di Francesca Augieri** (`Via Ferruccio Lamborghini, 118 – 41121 Modena`).

## Caratteristiche Principali

- **Direzione Artistica Luxury Editorial (Anti-AI)**: Palette calda e materica (`#FAF8F5` Bianco Gesso, `#EFECE6` Sabbia/Tortora, `#1C1B1A` Antracite profondo, `#9E7B56` Ottone caldo, `#2C3E35` Verde Salvia scuro), tipografia ad alto contrasto (*Cormorant Garamond* + *Plus Jakarta Sans*), griglie asimmetriche e linee architettoniche da `1px`.
- **Mobile-First Reale (375px–430px)**:
  - **Sticky Bottom Bar** sempre accessibile col pollice (*Chiama Ora* + *Prenota su WhatsApp*).
  - **Swipeable Carousels** con `scroll-snap` nativo su mobile per recensioni e lookbook.
  - **Menu Servizi Interattivo a Tab** (*Consulenza & Taglio*, *Colore & Luce*, *Rituali Kérastase*) con indicatori onesti (*Su consulenza* / *Prezzo definito in diagnosi*) e richiesta diretta su WhatsApp pre-compilata.
  - **Stato Orari Live (`Europe/Rome`)** con evidenza dell'apertura serale del **Giovedì (11:00 – 21:00)**.
- **Zero Stock Generico**: Slot fotografici predisposti in `/images/` con maquette editoriale automatica finché non vengono caricati gli scatti reali del salone.

## Anteprima Locale

```bash
cd /Users/Mac/.gemini/antigravity/scratch/cambio-look-parrucchieri
python3 -m http.server 8090
```

Apri `http://localhost:8090` nel browser (e testa la vista mobile `390x844` da Chrome DevTools).
