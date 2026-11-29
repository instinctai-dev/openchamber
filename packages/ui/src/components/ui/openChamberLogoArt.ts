// Nitro Chamber mark: a spider web - an outer octagon with eight spokes and
// three concentric web rings. The rings take the old cube tiers' place, so
// the waiting animation lights the web ring by ring. Kept in the ART shape
// OpenChamberLogo renders (walls, roof, tiers, shell).
export const OPEN_CHAMBER_LOGO_ART = {
  shell: [
    // Outer octagon.
    'M0 -48 L33.94 -33.94 L48 0 L33.94 33.94 L0 48 L-33.94 33.94 L-48 0 L-33.94 -33.94 Z',
    // Eight spokes, hub to rim.
    'M0 0 L0 -48',
    'M0 0 L33.94 -33.94',
    'M0 0 L48 0',
    'M0 0 L33.94 33.94',
    'M0 0 L0 48',
    'M0 0 L-33.94 33.94',
    'M0 0 L-48 0',
    'M0 0 L-33.94 -33.94',
  ],
  stroke: 2.2,
  // Faint octagon wash behind the web.
  roof: 'M0 -48 L33.94 -33.94 L48 0 L33.94 33.94 L0 48 L-33.94 33.94 L-48 0 L-33.94 -33.94 Z',
  roofOpacity: 0.06,
  // Three concentric web rings (donut paths: outer clockwise, inner reversed).
  tiers: [
    'M0 -40 L28.28 -28.28 L40 0 L28.28 28.28 L0 40 L-28.28 28.28 L-40 0 L-28.28 -28.28 Z M-26.45 -26.45 L-37.4 0 L-26.45 26.45 L0 37.4 L26.45 26.45 L37.4 0 L26.45 -26.45 L0 -37.4 Z',
    'M0 -27 L19.09 -19.09 L27 0 L19.09 19.09 L0 27 L-19.09 19.09 L-27 0 L-19.09 -19.09 Z M-17.61 -17.61 L-24.9 0 L-17.61 17.61 L0 24.9 L17.61 17.61 L24.9 0 L17.61 -17.61 L0 -24.9 Z',
    'M0 -14 L9.9 -9.9 L14 0 L9.9 9.9 L0 14 L-9.9 9.9 L-14 0 L-9.9 -9.9 Z M-8.41 -8.41 L-11.9 0 L-8.41 8.41 L0 11.9 L8.41 8.41 L11.9 0 L8.41 -8.41 L0 -11.9 Z',
  ],
  tierOpacity: [0.22, 0.27, 0.85],
  tierRest: [0.12, 0.15, 0.38],
  tierLit: [0.55, 0.48, 0.85],
  walls: [
    {
      // Left half-web wash.
      path: 'M0 -48 L-33.94 -33.94 L-48 0 L-33.94 33.94 L0 48 Z',
      gradient: {
        x1: -46,
        y1: -20,
        x2: -2,
        y2: 12,
        stops: [[0, 0.025], [0.72, 0.143], [1, 0.198]],
      },
    },
    {
      // Right half-web wash.
      path: 'M0 -48 L33.94 -33.94 L48 0 L33.94 33.94 L0 48 Z',
      gradient: {
        x1: 44,
        y1: 3,
        x2: 3,
        y2: -16,
        stops: [[0, 0.071], [0.68, 0.174], [1, 0.223]],
      },
    },
  ],
} as const;
