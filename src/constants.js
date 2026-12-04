// 7 default color (server has the same colors)
export const COLORS = [
  { name: 'Piros', value: '#e53935' },
  { name: 'Narancs', value: '#fb8c00' },
  { name: 'Sárga', value: '#fdd835' },
  { name: 'Zöld', value: '#43a047' },
  { name: 'Kék', value: '#1e88e5' },
  { name: 'Lila', value: '#8e24aa' },
  { name: 'Rózsaszín', value: '#ec407a' },
];

// Power up icons and descriptions
export const POWERUPS = {
  slow: {
    icon: '🐌',
    name: 'Lassítás',
    desc: 'Az ellenfél 5 mp-ig lassabb',
    color: '#8bc34a',
  },
  speed: {
    icon: '⚡',
    name: 'Gyorsítás',
    desc: 'Te leszel 5 mp-ig gyorsabb',
    color: '#ffc107',
  },
  freeze: {
    icon: '⏱️',
    name: 'Időmegállítás',
    desc: 'Az ellenfél 3 mp-re megáll',
    color: '#29b6f6',
  },
};
