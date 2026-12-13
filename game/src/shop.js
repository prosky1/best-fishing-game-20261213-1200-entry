export const UPGRADES = [
  { id: 'stronger_line', name: 'Stronger Line', desc: 'Tension rises slower.', price: 60 },
  { id: 'faster_reel', name: 'Faster Reel', desc: 'Drains stamina faster.', price: 50 },
  { id: 'lantern', name: 'Lantern', desc: 'Deep fish glow, +50% value.', price: 80 },
  { id: 'premium_bait', name: 'Premium Bait', desc: 'Wrong bait still tempts.', price: 70 },
  { id: 'longer_dock', name: 'Longer Dock', desc: 'Cast farther.', price: 90 },
  { id: 'coffee', name: 'Coffee', desc: '+15s next day.', price: 40 },
];

export function createUpgrades() {
  return { strongerLine: false, fasterReel: false, lantern: false, premiumBait: false, longerDock: false, coffee: false, owned: new Set() };
}

export function buyUpgrade(G, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up) return false;
  if (G.upgrades.owned.has(id)) return false;
  if (G.coins < up.price) return false;
  G.coins -= up.price;
  G.upgrades.owned.add(id);
  if (id === 'stronger_line') G.upgrades.strongerLine = true;
  if (id === 'faster_reel') G.upgrades.fasterReel = true;
  if (id === 'lantern') G.upgrades.lantern = true;
  if (id === 'premium_bait') G.upgrades.premiumBait = true;
  if (id === 'longer_dock') G.upgrades.longerDock = true;
  if (id === 'coffee') G.upgrades.coffee = true;
  if (G.audio) G.audio.chime();
  return true;
}