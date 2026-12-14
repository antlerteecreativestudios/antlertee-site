/**
 * Client work pages (/work/). Every piece here was made by Antlertee and each client allows its use (owner, 2026-12-14).
 * Only what the photos and the catalogue show is stated: no quantities, prices or timelines unless the owner gives them.
 */
import type { ImageId } from "./images";

export interface WorkCase {
  slug: string;
  client: string;
  /** What we made, as a short noun phrase for titles and cards. */
  made: string;
  summary: string;
  /** The finishes and build details you can see in the photos. */
  details: string[];
  /** The first photo is the card and share image. */
  images: [ImageId, ...ImageId[]];
  /** A manufacturing page with the same kind of work, for "make something like this". */
  related: { href: string; label: string };
}

export const workCases: WorkCase[] = [
  {
    slug: "spotify-radar-reflective-bombers",
    client: "Spotify RADAR Pakistan",
    made: "Reflective bomber jackets",
    summary:
      "Crew jackets for Spotify's RADAR Pakistan event: iridescent reflective bombers with the event branding printed front and back.",
    details: [
      "Iridescent reflective shell fabric",
      "Event branding printed on the front and back",
      "Rib collar, cuffs and hem",
      "Zip pockets",
    ],
    images: ["spotify-bomber-front", "spotify-bomber-back", "spotify-bomber-flat"],
    related: { href: "/manufacturing/reflective-jacket-manufacturer/", label: "Reflective jackets" },
  },
  {
    slug: "valour-washed-tees-and-hoodies",
    client: "Valour",
    made: "Washed tees and heavyweight hoodies",
    summary:
      "A run of hard garments for Valour: acid-wash and garment-dyed tees, a colour-block hoodie and a heavyweight fleece hoodie.",
    details: [
      "Acid-wash oversized tee with a large-format print",
      "Colour-block hoodie with contrast panels and outline embroidery",
      "Heavyweight fleece hoodie with a raised logo print",
      "Garment-dyed tee with a washed finish and a multi-colour back print",
    ],
    images: ["valour-acid-tee", "valour-colourblock-hoodie", "valour-heavyweight-hoodie", "valour-garment-dyed-tee"],
    related: { href: "/manufacturing/acid-wash-manufacturer/", label: "Acid wash and garment dye" },
  },
  {
    slug: "dream-reflective-hoodie",
    client: "Dream",
    made: "Reflective back-print hoodie",
    summary: "A black hoodie for Dream with a rainbow reflective DREAM print that runs across the back and down both sleeves.",
    details: [
      "Black hoodie",
      "Rainbow reflective print across the back and sleeves",
      "Small printed text and logo under the main print",
    ],
    images: ["work-dream-back", "hoodie-dream-reflective"],
    related: { href: "/manufacturing/reflective-jacket-manufacturer/", label: "Reflective prints" },
  },
  {
    slug: "prophetic-living-embroidered-tees",
    client: "Prophetic Living",
    made: "Embroidered logo tees",
    summary: "White tees for Prophetic Living with the brand mark embroidered: a small chest logo and a large back badge.",
    details: [
      "White tees",
      "Small embroidered chest logo with the brand name",
      "Large embroidered back badge in two greens",
    ],
    images: ["work-prophetic-back", "work-prophetic-chest", "work-prophetic-close"],
    related: { href: "/manufacturing/print-and-embroidery/", label: "Print and embroidery" },
  },
  {
    slug: "basketball-team-kits",
    client: "Warriors and Horizon",
    made: "Basketball jerseys and shorts",
    summary:
      "Team basketball kits: a green and gold Warriors jersey and shorts set, and a blue and orange Horizon jersey, each with team names and player numbers.",
    details: [
      "Sublimated basketball jerseys",
      "Team name and player number on every jersey",
      "Matching shorts in the team colours (Warriors)",
    ],
    images: ["jersey-warriors", "work-warriors-21", "work-warriors-shorts", "work-horizon"],
    related: { href: "/products/", label: "Jerseys and the full rack" },
  },
];

export function getWorkCase(slug: string): WorkCase | undefined {
  return workCases.find((c) => c.slug === slug);
}
