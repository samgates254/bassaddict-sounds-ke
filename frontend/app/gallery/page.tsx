import { ShopPhotoGallery } from "@/components/shop-photo-gallery";
import { WorkshopVideoLibrary } from "@/components/workshop-video-library";
import { InstallationGallery } from "@/components/installation-gallery";
import { getInstallations } from "@/lib/api/workshop";

import { EmptyState } from "@/components/empty-state";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getBusiness } from "@/lib/api/business";
import { SHOP_PHOTOS } from "@/lib/gallery";
import { pageMetadata } from "@/lib/seo";

const ASK =
  "Hello Bassaddict Sounds KE,\nCould you send photos of a recent installation?\nThank you.";

export const metadata = pageMetadata({
  title: "Gallery",
  path: "/gallery",
  description:
    "Supplied shop photographs from Bassaddict Sounds KE. These are equipment photos, not a priced catalog.",
});

export default async function GalleryPage() {
  const [{ business }, projects] = await Promise.all([getBusiness(), getInstallations()]);

  return (
    <div className="pb-8">
      <InstallationGallery projects={projects.ok ? projects.data : []} number={business.whatsapp_number}/>
      <WorkshopVideoLibrary/>
      <div className="audio-container"><p className="audio-kicker">Equipment photographs</p></div>
      <div className="site grid items-end gap-8 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-7">
          <p className="label">Lookbook</p>
          <h2 className="poster mt-4 font-display text-6xl sm:text-8xl">Equipment lookbook</h2>
        </div>
        <p className="max-w-sm text-mute md:col-span-4 md:col-start-9 md:pb-2">
          Supplied equipment photographs. Browse the equipment catalog for current product details.
        </p>
      </div>
      {SHOP_PHOTOS.length === 0 ? (
        <div className="site">
          <EmptyState title="No photographs yet">
            <p>The shop has not added photographs.</p>
          </EmptyState>
        </div>
      ) : (
        <ShopPhotoGallery photos={SHOP_PHOTOS}/>
      )}
      <div className="site pt-12">
        <WhatsAppButton number={business.whatsapp_number} message={ASK}>
          Ask for recent install photos
        </WhatsAppButton>
      </div>
    </div>
  );
}
