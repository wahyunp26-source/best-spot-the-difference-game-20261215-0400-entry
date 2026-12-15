// Twin Postcards — scene catalogue.
// Every scene hides exactly seven differences. Coordinates are normalised to
// one picture panel (x: 0..1 left→right, y: 0..1 top→bottom) and r is the
// click radius in the same units. The painters in art.js place the changing
// element exactly on these points, so what the player clicks is what changed.
export const PANEL_W = 600;
export const PANEL_H = 512;

export const SCENES = [
  {
    id: 'harbour', name: 'Dawn Harbour', place: 'Postcard No. 1 · the fishing quay',
    accent: '#ff8a5c', sky: ['#2e4a7a', '#f7b267', '#ffe3b3'],
    diffs: [
      { x: 0.16, y: 0.30, r: 0.055, label: 'the lighthouse lamp' },
      { x: 0.83, y: 0.18, r: 0.055, label: 'a gull in the sky' },
      { x: 0.38, y: 0.62, r: 0.060, label: 'the red boat sail' },
      { x: 0.62, y: 0.74, r: 0.055, label: 'a barrel on the quay' },
      { x: 0.52, y: 0.40, r: 0.055, label: 'the clock tower hands' },
      { x: 0.90, y: 0.56, r: 0.055, label: 'the striped awning' },
      { x: 0.27, y: 0.84, r: 0.055, label: 'a cat by the crates' },
    ],
  },
  {
    id: 'market', name: 'Night Market', place: 'Postcard No. 2 · lantern lane',
    accent: '#ffd166', sky: ['#141b3d', '#33255e', '#6d3b6e'],
    diffs: [
      { x: 0.50, y: 0.16, r: 0.060, label: 'the big paper lantern' },
      { x: 0.14, y: 0.46, r: 0.055, label: 'a hanging sign' },
      { x: 0.86, y: 0.42, r: 0.055, label: 'the noodle stall flag' },
      { x: 0.33, y: 0.72, r: 0.055, label: 'a stack of bowls' },
      { x: 0.68, y: 0.80, r: 0.055, label: 'the little dog' },
      { x: 0.24, y: 0.24, r: 0.050, label: 'a string of bulbs' },
      { x: 0.58, y: 0.52, r: 0.055, label: 'the parasol colour' },
    ],
  },
  {
    id: 'train', name: 'Mountain Train', place: 'Postcard No. 3 · the pine pass',
    accent: '#7bd88f', sky: ['#7ec8e3', '#cdeffd', '#fff6d8'],
    diffs: [
      { x: 0.72, y: 0.22, r: 0.055, label: 'the summit flag' },
      { x: 0.20, y: 0.38, r: 0.055, label: 'a hot-air balloon' },
      { x: 0.46, y: 0.66, r: 0.060, label: 'the locomotive number' },
      { x: 0.84, y: 0.70, r: 0.055, label: 'a signal lamp' },
      { x: 0.30, y: 0.82, r: 0.055, label: 'the station bench flowers' },
      { x: 0.60, y: 0.44, r: 0.050, label: 'a pine tree' },
      { x: 0.12, y: 0.66, r: 0.055, label: 'the crossing sign' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', place: 'Postcard No. 4 · under the lagoon',
    accent: '#4dd0e1', sky: ['#0b3d66', '#117a9e', '#3ec6c6'],
    diffs: [
      { x: 0.78, y: 0.30, r: 0.060, label: 'the sea turtle' },
      { x: 0.18, y: 0.22, r: 0.055, label: 'a school of fish' },
      { x: 0.42, y: 0.78, r: 0.060, label: 'the treasure chest' },
      { x: 0.64, y: 0.58, r: 0.055, label: 'a starfish' },
      { x: 0.26, y: 0.56, r: 0.055, label: 'the purple anemone' },
      { x: 0.88, y: 0.82, r: 0.055, label: 'a pearl in the clam' },
      { x: 0.52, y: 0.36, r: 0.050, label: 'rising bubbles' },
    ],
  },
  {
    id: 'village', name: 'Autumn Village', place: 'Postcard No. 5 · maple hollow',
    accent: '#ffb347', sky: ['#8ec9e8', '#fde8c8', '#fff3d6'],
    diffs: [
      { x: 0.82, y: 0.26, r: 0.055, label: 'the windmill sails' },
      { x: 0.16, y: 0.50, r: 0.055, label: 'a pumpkin by the fence' },
      { x: 0.48, y: 0.38, r: 0.055, label: 'the cottage chimney smoke' },
      { x: 0.34, y: 0.76, r: 0.055, label: 'the bicycle' },
      { x: 0.68, y: 0.84, r: 0.055, label: 'a pile of leaves' },
      { x: 0.58, y: 0.60, r: 0.050, label: 'the scarecrow hat' },
      { x: 0.26, y: 0.20, r: 0.050, label: 'a kite in the sky' },
    ],
  },
  {
    id: 'oasis', name: 'Desert Oasis', place: 'Postcard No. 6 · the last well',
    accent: '#ffd97a', sky: ['#3a6ea8', '#f2c078', '#ffe9bd'],
    diffs: [
      { x: 0.50, y: 0.20, r: 0.055, label: 'the sun disc' },
      { x: 0.18, y: 0.58, r: 0.060, label: 'the camel saddle' },
      { x: 0.84, y: 0.44, r: 0.055, label: 'a palm frond' },
      { x: 0.38, y: 0.82, r: 0.055, label: 'a clay jar' },
      { x: 0.66, y: 0.72, r: 0.055, label: 'the tent doorway' },
      { x: 0.28, y: 0.36, r: 0.050, label: 'a distant dune flag' },
      { x: 0.90, y: 0.84, r: 0.055, label: 'a desert fox' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
