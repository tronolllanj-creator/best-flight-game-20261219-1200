export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#1b1226',
  skyMid: '#5c223a',
  skyBottom: '#d96542',
  sun: '#ffeb80',
  seaDeep: '#081c24',
  seaShallow: '#10454f',
  seaGlitter: '#f4a261',
  landGrass: '#2d4a22',
  landHill: '#1e3316',
  sand: '#e9c46a',
  sandWet: '#c29b48',
  mountain: '#3d2638',
  mountainDistant: '#261722',
  planeBody: '#d9534f',
  planeTrim: '#ffffff',
  planeWing: '#c9302c',
  planeGlass: '#46b8da',
  ringNormal: '#48cae4',
  ringActive: '#ffd166',
  ringHit: '#52b788',
  ringPost: '#e9ecef',
  runway: '#343a40',
  runwayStripe: '#f8f9fa',
  runwayLight: '#ffb703',
  lighthouseBody: '#f8f9fa',
  lighthouseStripe: '#e63946',
  lighthouseBeam: 'rgba(255, 255, 200, 0.35)',
  turbineTower: '#adb5bd',
  turbineBlade: '#dee2e6',
  townWall: '#4a3525',
  townRoof: '#780000',
  windowLit: '#ffb703',
  windowDark: '#212529',
  hudText: '#f8f9fa',
  hudDim: '#6c757d',
  hudPanel: 'rgba(10, 15, 22, 0.75)',
  hudGauge: '#00f5d4',
  hudWarning: '#ff3333',
  hudBoost: '#70e000',
  vignette: 'rgba(0, 0, 0, 0.45)'
};

export const COURSE = {
  ringCount: 12,
  parTime: 75.0,
  runway: {
    x: 120.0,
    z: 3200.0,
    heading: 0.15,
    length: 600.0,
    width: 60.0
  }
};

export const FONT = "'Courier New', Courier, monospace";
PALETTE.sea = PALETTE.seaDeep;
PALETTE.land = PALETTE.landGrass;
PALETTE.lighthouse = PALETTE.lighthouseBody;
PALETTE.beacon = PALETTE.lighthouseBeam;
PALETTE.turbine = PALETTE.turbineTower;
PALETTE.roof = PALETTE.townRoof;
PALETTE.window = PALETTE.windowLit;
PALETTE.runwayEdge = PALETTE.runwayLight;
PALETTE.ringNext = PALETTE.ringActive;
PALETTE.ring = PALETTE.ringNormal;
PALETTE.planeShadow = PALETTE.sand;
PALETTE.plane = PALETTE.planeBody;
PALETTE.cockpit = PALETTE.planeBody;
PALETTE.particle = PALETTE.sand;
PALETTE.hud = PALETTE.hudText;
export const FLARE_ASSIST = 0.35; // landing flare smoothing factor
