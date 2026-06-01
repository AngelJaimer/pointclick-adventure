// Dialogue trees. Each node: an NPC line + the player's response options.
// An option's `to` points to the next node ('end' closes the conversation).
// `set` raises a flag; `if`/`ifNot` gate an option's visibility on a flag;
// `once` hides the option after it has been chosen; `give` grants an item id.
export interface Opt {
  text: string;
  to: string;
  set?: string;
  give?: string;   // grant this item id when chosen
  if?: string;
  ifNot?: string;
  once?: boolean;
  card?: string[]; // show an ending/transition card when chosen (end an episode in dialogue)
  goto?: string;   // room to travel to after the card (absent = terminal)
}
export interface DialogueNode {
  npc: string;
  options: Opt[];
}
export type Dialogue = Record<string, DialogueNode>;

// Example dialogue tree — the innkeeper. He hints at the puzzle
// (he wants a coin) without handing the solution over directly.
export const POSADERO_DIALOGUE: Dialogue = {
  start: {
    npc: '¡Bienvenido a la posada! ¿Una jarra, una cama, o solo a calentarte junto al fuego?',
    options: [
      { text: '¿Qué guardas en ese cofre?', to: 'cofre' },
      { text: '¿Necesitas algo?', to: 'moneda' },
      { text: '¿Quién eres?', to: 'quien', once: true },
      { text: 'Nada, gracias. (Salir)', to: 'end' },
    ],
  },
  cofre: {
    npc: 'Ah, el cofre. Lo abre una llave que guardo con mimo... pero las llaves, amigo, no son gratis.',
    options: [
      { text: '¿Y cómo consigo esa llave?', to: 'moneda' },
      { text: 'Ya veo. (Salir)', to: 'end' },
    ],
  },
  moneda: {
    npc: 'Una moneda de plata y la llave es tuya. Hay una rodando por la plaza, si abres bien el ojo.',
    options: [
      { text: 'La buscaré.', to: 'end', set: 'goal_moneda' },
    ],
  },
  quien: {
    npc: 'El posadero, ¿quién va a ser? Llevo aquí desde antes de que tú nacieras, y pienso seguir.',
    options: [
      { text: 'Encantado.', to: 'start' },
      { text: '(Salir)', to: 'end' },
    ],
  },
};
