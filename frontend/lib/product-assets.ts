type AssetImage = {
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
};

/**
 * Local product photograph → catalog slug.
 *
 * The filename is an asset identifier. It is not a price, and digits in the
 * filename are not shillings. Public prices come from the product API.
 * Customer prices come from GET /api/v1/me/prices/.
 *
 * When Django Admin already has an image URL, that URL wins.
 * Add a random file such as 483721.jpg by appending a row here and placing
 * the file in public/images/products/. Do not encode the price in the name.
 */
export const PRODUCT_ASSETS: readonly { file: string; slug: string; secondaryFiles?: string[] }[] = [
  { file: "pioneer-ts-6900pro.jpg", slug: "pioneer-ts-6900pro" },
  { file: "pioneer-ts-z65f.jpg", slug: "pioneer-ts-z65f" },
  { file: "kuerl-subwoofer.jpg", slug: "kuerl-subwoofer" },
  { file: "monitor-9-inch.jpg", slug: "monitor-9-inch" },
  { file: "monitor-7-inch.jpg", slug: "monitor-7-inch" },
  { file: "pioneer-mvh-245bt.jpg", slug: "pioneer-mvh-245bt" },
  { file: "kenwood-kwd-x17.jpg", slug: "kenwood-kwd-x17" },
  { file: "sony-dsg-jl7.jpg", slug: "sony-dsg-jl7" },
  { file: "stv-5589.jpg", slug: "stv-5589" },
  { file: "stv-extra-bass-1162.jpg", slug: "stv-extra-bass-1162" },
  { file: "stv-5586.jpg", slug: "stv-5586" },
  { file: "stv-tagwood.jpg", slug: "stv-tagwood-board" },
  { file: "pioneer-ts-w3254.jpg", slug: "pioneer-ts-w3254-sub" },
  { file: "kenwood-12-sub.jpg", slug: "kenwood-12-subwoofer" },
  { file: "pioneer-ts-a6995r.jpg", slug: "pioneer-ts-a6995r" },
  { file: "sony-xs-fb6930.jpg", slug: "sony-xs-fb6930" },
  { file: "pioneer-ts-a3054.jpg", slug: "pioneer-ts-a3054-sub" },
  { file: "pioneer-ts-r6951s.jpg", slug: "pioneer-ts-r6951s" },
  { file: "pioneer-ts-b350pro.jpg", slug: "pioneer-ts-b350pro-bullet" },
  { file: "pioneer-ts-a6986s.jpg", slug: "pioneer-ts-a6986s" },
  { file: "nakamichi-nse6.jpg", slug: "nakamichi-nse6" },
  { file: "flux-neo260.jpg", slug: "flux-neo260" },
  { file: "pioneer-ts-a1696s.jpg", slug: "pioneer-ts-a1696s" },
  { file: "pioneer-ts-g1610f.jpg", slug: "pioneer-ts-g1610f" },
  { file: "vlang-underseat.jpg", slug: "vlang-underseat-subwoofer" },
  { file: "tweeter-coil-pair.jpg", slug: "apart-tweeter-coil-pair" },
  { file: "kenwood-4ch-amp.jpg", slug: "kenwood-1000w-4channel" },
  { file: "audiobank-ab43n.jpg", slug: "audiobank-ab43n" },
  { file: "pioneer-gm-e7004.jpg", slug: "pioneer-gm-e7004" },
  { file: "pioneer-gm-a6704.jpg", slug: "pioneer-gm-a6704" },
  { file: "boschmann-1500.jpg", slug: "boschmann-1500w" },
  { file: "stv-xlr-set.jpg", slug: "stv-xlr-connectors" },
  { file: "power-speakon.jpg", slug: "power-speakon-set" },
  { file: "speakon-good.jpg", slug: "speakon-connectors-premium" },
  { file: "speakon-small.jpg", slug: "speakon-connectors-small" },
  { file: "jack-to-jack.jpg", slug: "jack-to-jack-cable" },
  { file: "rca-jack-set.jpg", slug: "rca-plug-set" },
  { file: "rca-2by1.jpg", slug: "rca-2by1-cable" },
  { file: "rca-3x3.jpg", slug: "rca-3by3-cable" },
  { file: "speaker-cable-15mm.jpg", slug: "speaker-cable-15mm" },
  { file: "mic-cable-100m.jpg", slug: "stv-mic-cable-100m" },
  { file: "flat-twin-cable.jpg", slug: "flat-twin-electrical-cable" },
  { file: "devils-eye.jpg", slug: "devils-eye-led-screen" },
  { file: "led-smart-strip.jpg", slug: "led-smart-neon-strip" },
  { file: "led-flex-welcome.jpg", slug: "led-flexible-display" },
  { file: "hdmi-splitter.jpg", slug: "hdmi-splitter-1080p" },
  { file: "wall-mount.jpg", slug: "stv-t44-wall-mount" },
  { file: "stv-box-16gb.jpg", slug: "stv-4k-android-box-16gb" },
  { file: "mi-tv-stick.jpg", slug: "mi-tv-stick" },
  { file: "stv-mt-x708.jpg", slug: "stv-mt-x708-equalizer" },
  { file: "boschmann-eqx75.jpg", slug: "boschmann-eqx-75pro" },
  { file: "multimeter.jpg", slug: "stv-digital-multimeter" },
  { file: "mp-aa-3000.jpg", slug: "mp-aa-rechargeable-3000" },
  { file: "mp-charger.jpg", slug: "mp-standard-charger" },
  { file: "psu-12v15a.jpg", slug: "power-supply-12v-15a" },
  { file: "psu-12v30a.jpg", slug: "power-supply-12v-30a" },
  { file: "car-entertainment-9.jpg", slug: "car-entertainment-system-9" },
  { file: "car-multimedia.jpg", slug: "car-multimedia-system" },
  { file: "mp3-board.jpg", slug: "stv-mp3-audio-board" },
  { file: "pioneer-ts-w312d4.jpg", slug: "pioneer-ts-w312d4" },
  { file: "pioneer-ts-520.jpg", slug: "pioneer-ts-520" },
  { file: "fat-jack.jpg", slug: "fat-jack" },
  { file: "phone-jack-small.jpg", slug: "phone-jack-small" },
  { file: "electrical-cable-yellow.jpg", slug: "electrical-cable-yellow" },
  { file: "speaker-cable-gauge.jpg", slug: "speaker-cable-gauge" },
  { file: "stv-box-8gb.jpg", slug: "stv-box-8gb" },
  { file: "stv-box-red.jpg", slug: "stv-box-red" },
  { file: "hifonics-bxipro20.jpg", slug: "hifonics-bxipro-20" },
  { file: "audiobank-tab3dx.jpg", slug: "audiobank-tab-3dx-crossover" },
  { file: "pioneer-ts-6975v3.jpg", slug: "pioneer-ts-6975-v3" },
  { file: "pioneer-ts-r1051s.jpg", slug: "pioneer-ts-r1051s" },
  { file: "kenwood-kfc-s1666.jpg", slug: "kenwood-kfc-s1666" },
  { file: "kenwood-kfc-t40a.jpg", slug: "kenwood-kfc-t40a" },
  { file: "nrd-audio-nrd-t350.jpg", slug: "nrd-audio-nrd-t350" },
  { file: "nrd-audio-nrd-s20.jpg", slug: "nrd-audio-nrd-s20" },
  { file: "pioneer-pro-red-bullet.jpg", slug: "pioneer-pro-red-bullet" },
  { file: "misound-pro-650m.jpg", slug: "misound-pro-650m-midrange" },
  { file: "pioneer-mvh-s325bt.jpg", slug: "pioneer-mvh-s325bt" },
  { file: "nakamichi-nq711b.jpg", slug: "nakamichi-nq711b" },
  { file: "nakamichi-n-t20.jpg", slug: "nakamichi-n-t20" },
  { file: "pioneer-gm-d-mono.jpg", slug: "pioneer-gm-d-mono-amplifier" },
  { file: "bassaddict-power-distribution-block.jpg", slug: "bassaddict-power-distribution-block" },
  { file: "pioneer-champion-dual-12-ported-enclosure.jpg", slug: "pioneer-champion-dual-12-ported-enclosure" },
  { file: "kenwood-kac-hqr1004.jpg", slug: "kenwood-kac-hqr1004", secondaryFiles: ["kenwood-kac-hqr1004-back.jpg"] },
  { file: "pioneer-champion-pro-12-slot-ported-sub.jpg", slug: "pioneer-champion-pro-12-slot-ported-sub" },
  { file: "pioneer-champion-12-sub-rgb-spectrum.jpg", slug: "pioneer-champion-12-sub-rgb-spectrum" },
  { file: "b2-audio-competition-subwoofer.jpg", slug: "b2-audio-competition-subwoofer" },
  { file: "fi-audio-competition-subwoofer.jpg", slug: "fi-audio-competition-subwoofer" },
  { file: "pioneer-6x9-coaxial-carpeted-glow.jpg", slug: "pioneer-6x9-coaxial-carpeted-glow" },
  { file: "pioneer-ts-t120.jpg", slug: "pioneer-ts-t120" },
  { file: "elevation-audio-midbass-driver.jpg", slug: "elevation-audio-midbass-driver" },
  { file: "pro-vented-magnet-midbass-driver.jpg", slug: "pro-vented-magnet-midbass-driver" },
  { file: "subwoofer-voice-coil-75mm.jpg", slug: "subwoofer-voice-coil-75mm" },
  { file: "subwoofer-voice-coil-65mm.jpg", slug: "subwoofer-voice-coil-65mm" },
  { file: "subwoofer-voice-coil-99mm.jpg", slug: "subwoofer-voice-coil-99mm" },
  { file: "titanium-bullet-tweeter-diaphragm.jpg", slug: "titanium-bullet-tweeter-diaphragm" },
  { file: "dome-tweeter-voice-coil-pair.jpg", slug: "dome-tweeter-voice-coil-pair" },
  { file: "audiobank-tango-ab-47n-amp.jpg", slug: "audiobank-tango-ab-47n-amp" },
  { file: "maxeeder-5farad-power-capacitor.jpg", slug: "maxeeder-5farad-power-capacitor" },
  { file: "digital-power-capacitor-4farad.jpg", slug: "digital-power-capacitor-4farad" },
  { file: "audiobank-tab-3dxi-crossover.jpg", slug: "audiobank-tab-3dxi-crossover" },
  { file: "dic-dc24-12-stepdown-converter.jpg", slug: "dic-dc24-12-stepdown-converter" },
  { file: "wz288a-subwoofer-stereo-amp-board.jpg", slug: "wz288a-subwoofer-stereo-amp-board" },
  { file: "compact-12v-amplifier-module.jpg", slug: "compact-12v-amplifier-module" },
  { file: "custom-car-audio-demo-tower.jpg", slug: "custom-car-audio-demo-tower" },
  { file: "single-din-dash-pocket-spacer.jpg", slug: "single-din-dash-pocket-spacer" },
  { file: "transparent-inline-anl-fuse-holder.jpg", slug: "transparent-inline-anl-fuse-holder" },
  { file: "anderson-style-power-quick-disconnect.jpg", slug: "anderson-style-power-quick-disconnect" },
  { file: "gold-plated-rca-male-plugs.jpg", slug: "gold-plated-rca-male-plugs" },
  { file: "car-interior-ambient-el-neon-kit.jpg", slug: "car-interior-ambient-el-neon-kit" },
  { file: "diy-usb-12ch-led-controller.jpg", slug: "diy-usb-12ch-led-controller" },
];

const bySlug = new Map(PRODUCT_ASSETS.map((asset) => [asset.slug, asset]));

export function productAssetPath(slug: string) {
  const asset = bySlug.get(slug);
  return asset ? `/images/products/${asset.file}` : null;
}

export function catalogImages(slug: string, name: string, images: AssetImage[]) {
  if (images.length > 0) return images;
  const asset = bySlug.get(slug);
  if (!asset) return images;

  const result: AssetImage[] = [
    {
      image_url: `/images/products/${asset.file}`,
      alt_text: name,
      is_primary: true,
      sort_order: 0,
    },
  ];

  if (asset.secondaryFiles) {
    asset.secondaryFiles.forEach((secFile, idx) => {
      result.push({
        image_url: `/images/products/${secFile}`,
        alt_text: `${name} (Angle ${idx + 2})`,
        is_primary: false,
        sort_order: idx + 1,
      });
    });
  }

  return result;
}

export function displayImage(product: {
  slug: string;
  name: string;
  primary_image: AssetImage | null;
}) {
  if (product.primary_image) return product.primary_image;
  const images = catalogImages(product.slug, product.name, []);
  return images[0] ?? null;
}
