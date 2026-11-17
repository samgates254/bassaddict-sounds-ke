export interface ProductVideo {
  slug: string;
  videoUrl: string;
  posterUrl: string;
  title: string;
  description: string;
  duration: string;
  genuineDemonstration: boolean;
  genuineAudio: boolean;
  aspectRatio: "16:9" | "9:16";
}

export const PRODUCT_VIDEOS: Record<string, ProductVideo> = {
  "pioneer-champion-12-sub-rgb-spectrum": {
    slug: "pioneer-champion-12-sub-rgb-spectrum",
    videoUrl: "/videos/pioneer-champion-12-sub-rgb-demo.mp4",
    posterUrl: "/videos/pioneer-champion-12-sub-rgb-demo-poster.jpg",
    title: "Pioneer Champion 12\" Subwoofer Live High-Excursion & RGB Spectrum Audition",
    description:
      "Recorded at high frame rate demonstrating genuine cone excursion, surround control, and real-time audio reactivity with a 32-segment LED spectrum meter.",
    duration: "0:20",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "pioneer-champion-pro-12-slot-ported-sub": {
    slug: "pioneer-champion-pro-12-slot-ported-sub",
    videoUrl: "/videos/pioneer-champion-pro-live-bass-demo.mp4",
    posterUrl: "/videos/pioneer-champion-pro-live-bass-demo-poster.jpg",
    title: "Pioneer Champion Series PRO 12\" 2400W Ported Subwoofer Showroom Audition",
    description:
      "Live bench demonstration of the 2400W Champion PRO subwoofer in a slot-ported cabinet, showing deep low-frequency acoustic pressure and rapid recovery.",
    duration: "0:28",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "pioneer-6x9-coaxial-carpeted-glow": {
    slug: "pioneer-6x9-coaxial-carpeted-glow",
    videoUrl: "/videos/pioneer-6x9-coaxial-enclosure-glow.mp4",
    posterUrl: "/videos/pioneer-6x9-coaxial-enclosure-glow-poster.jpg",
    title: "Pioneer 6x9\" Coaxial Speakers in Custom Carpeted Enclosures with Blue Glow",
    description:
      "Visual and acoustic inspection of Pioneer 6x9 triaxial drivers installed in custom acoustic wedge pods with 12V blue accent ring illumination.",
    duration: "0:22",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "kenwood-kac-hqr1004": {
    slug: "kenwood-kac-hqr1004",
    videoUrl: "/videos/kenwood-kac-hqr1004-unboxing.mp4",
    posterUrl: "/videos/kenwood-kac-hqr1004-unboxing-poster.jpg",
    title: "Kenwood KAC-HQR1004 1200W 4/3/2-Channel Amplifier Physical Architecture Overview",
    description:
      "Unboxing and architectural inspection of the Kenwood KAC-HQR1004 HQ Reference carton showing dimensions, terminal layout, cooling fan, and filter switches.",
    duration: "0:20",
    genuineDemonstration: true,
    genuineAudio: false,
    aspectRatio: "16:9",
  },
  "b2-audio-competition-subwoofer": {
    slug: "b2-audio-competition-subwoofer",
    videoUrl: "/videos/competition-subwoofers-b2-audio-demo.mp4",
    posterUrl: "/videos/competition-subwoofers-b2-audio-demo-poster.jpg",
    title: "B2 Audio Competition High-Excursion Subwoofer Driver Demonstration",
    description:
      "Close-up inspection of the competition-grade carbon-fiber dust cap, heavy red-stitched tall-roll surround, and massive motor structure.",
    duration: "0:24",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "pioneer-mvh-245bt": {
    slug: "pioneer-mvh-245bt",
    videoUrl: "/videos/pioneer-radio-unboxing.mp4",
    posterUrl: "/videos/pioneer-radio-teaser.mp4",
    title: "Pioneer Single-DIN Bluetooth Receiver Unboxing & Harness Assembly",
    description:
      "Detailed workbench unboxing and assembly of Pioneer head unit, showing ISO wiring harness, remote control, and front panel controls.",
    duration: "0:58",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "misound-pro-650m-midrange": {
    slug: "misound-pro-650m-midrange",
    videoUrl: "/videos/misound-pro-650m-demo.mp4",
    posterUrl: "/videos/bassaddict-tuning-preview.mp4",
    title: "MISOUND High-Output Midrange Drivers Bench Audio Demonstration",
    description:
      "In-depth 91-second unboxing and technical review of high-sensitivity vocal midrange loudspeaker drivers under active sound playback.",
    duration: "1:31",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
  "sony-dsg-jl7": {
    slug: "sony-dsg-jl7",
    videoUrl: "/videos/workshop-dsp-tuning-demo.mp4",
    posterUrl: "/videos/workshop-dsp-tuning-demo.mp4",
    title: "Workshop DSP & 7-Band Parametric Equalizer Audio System Tuning",
    description:
      "Hands-on sound tuning demonstration showing in-dash head unit pairing with external 7-band equalizer for precision vocal and bass response.",
    duration: "0:39",
    genuineDemonstration: true,
    genuineAudio: true,
    aspectRatio: "9:16",
  },
};

export function getProductVideo(slug: string): ProductVideo | undefined {
  return PRODUCT_VIDEOS[slug];
}

export function getAllProductVideos(): ProductVideo[] {
  return Object.values(PRODUCT_VIDEOS);
}
