// ============================================================
//  GAME CONFIG
//  Edit this file (plus src/rooms/*, src/content/*, and
//  src/screens/title.ts) to turn the kit into your own game.
//  The engine (src/engine, src/art, src/scumm, src/audio,
//  src/main.ts) is generic — you rarely need to touch it.
// ============================================================

export const CONFIG = {
  // --- Title screen text ---
  titleSmall: 'UNA AVENTURA DE',   // small line above the logo (scale 2)
  title: 'EJEMPLO',                // the big logo word (scale 4 — keep it short, ~8 chars)
  subtitle: 'Una plantilla point-and-click',
  credit: 'hecho con pointclick-kit',

  // --- Per-scene music ---
  // Map a room id to a theme ('town' | 'gate' | 'sardana' | 'medieval');
  // any room not listed uses defaultTheme. The player can still override
  // via the in-game song selector.
  roomTheme: { plaza: 'town', posada: 'town' } as Record<string, string>,
  defaultTheme: 'town',

  // --- Save slot (localStorage). Make it unique per game. ---
  saveKey: 'pointclick_example_save_v1',

  // --- About / legal panel (gear -> Acerca de). Keep lines ~40 chars. ---
  aboutTitle: 'EJEMPLO',
  about: [
    'Una aventura de ejemplo, hecha con',
    'pointclick-kit.',
    '',
    '(c) 2026 Tu Nombre. Todos los derechos',
    'reservados sobre tu contenido original.',
    '',
    'Edita este texto en src/config.ts.',
  ],
};
