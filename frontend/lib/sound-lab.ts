export type SoundPreset = {
  id: string;
  name: string;
  style: string;
  description: string;
  goal: string;
  image: string;
  imageAlt: string;
  bpm: number;
  root: number;
  kick: number[];
  snare: number[];
  bass: number[];
  chords: number[];
  eq: [number, number, number];
};

// Original, synthesized rhythms. These are listening references, not product measurements.
export const soundPresets: SoundPreset[] = [
  {
    id: "reggae", name: "Kingston Roll", style: "Reggae",
    description: "A spacious one-drop feel with a rounded bass line and offbeat chords.",
    goal: "Balanced System", image: "/images/sound-lab/enclosure.webp",
    imageAlt: "Showroom subwoofer enclosure",
    bpm: 78, root: 36, kick: [4, 12], snare: [4, 12],
    bass: [0, 3, 6, 8, 11, 14], chords: [2, 6, 10, 14], eq: [3, 0, 1],
  },
  {
    id: "bass", name: "Nairobi Low End", style: "Deep Bass",
    description: "Long low notes and a restrained beat for exploring bass weight.",
    goal: "Deep Bass", image: "/images/sound-lab/subwoofer.webp",
    imageAlt: "Showroom subwoofer driver",
    bpm: 90, root: 33, kick: [0, 3, 7, 10, 12], snare: [4, 12],
    bass: [0, 3, 7, 10, 12, 15], chords: [2, 10], eq: [5, -1, 0],
  },
  {
    id: "afrobeat", name: "Afro Pulse", style: "Afrobeat",
    description: "Syncopated percussion, a moving bass line and bright chord accents.",
    goal: "Daily Driver", image: "/images/sound-lab/head-unit.webp",
    imageAlt: "Showroom head unit packaging",
    bpm: 108, root: 38, kick: [0, 6, 8, 14], snare: [4, 12],
    bass: [0, 2, 6, 8, 11, 14], chords: [1, 5, 9, 13], eq: [1, 1, 2],
  },
  {
    id: "wahala", name: "Wahala Drive", style: "Wahala",
    description: "An energetic, syncopated groove with punchy drums and bright accents.",
    goal: "High Output", image: "/images/sound-lab/taramps-amplifier.webp",
    imageAlt: "Showroom Taramps amplifier",
    bpm: 118, root: 37, kick: [0, 3, 6, 8, 11, 14], snare: [4, 12],
    bass: [0, 3, 6, 8, 11, 14], chords: [2, 6, 10, 14], eq: [3, 1, 3],
  },
];

export const midiFrequency = (note: number) => 440 * Math.pow(2, (note - 69) / 12);
export const stepDuration = (bpm: number) => 60 / bpm / 4;
