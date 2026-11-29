import type { HeroClip } from "@/components/HeroVideo";
import type { ImageId } from "@/content/images";
import { facts } from "@/content/site";

/** One search-facing page per technique. Only facts from the product shelf and `facts` appear here. */
export interface Service {
  slug: string;
  /** Short name for links. */
  label: string;
  title: string;
  seoTitle: string;
  description: string;
  line: string;
  /** Hero footage, or a still photo where we have no clip. */
  clip?: HeroClip;
  image?: ImageId;
  intro: string[];
  points: string[];
  /** The guide under "What we make": a heading, short paragraphs, and named items ("Screen print: when to use it"). */
  sections: { heading: string; text?: string[]; items?: { name: string; text: string }[] }[];
  /** Related guides on the blog. */
  reading: { href: string; label: string }[];
  products: string[];
  /** Shown in place of the product shelf. */
  gallery?: { image: ImageId; name: string }[];
  faqs: { q: string; a: string }[];
}

const order = [
  { q: "What is the minimum order?", a: `${facts.moqNote}.` },
  { q: "How long does a sample take?", a: `Sampling takes ${facts.sampling}.` },
  { q: "Do you ship outside Pakistan?", a: "Yes. We are based in Karachi and ship worldwide." },
];

export const services: Service[] = [
  {
    slug: "hoodie-manufacturer-pakistan",
    label: "Hoodie manufacturing",
    title: "Hoodie manufacturer",
    seoTitle: "Hoodie manufacturer in Karachi, Pakistan",
    description: `Custom private-label hoodies made in Karachi: 350+ and 450+ GSM fleece, oversized fits, print and embroidery. MOQ ${facts.moq}.`,
    line: "Heavy fleece, your label.",
    clip: "washed-sweats",
    intro: [
      "We make private-label hoodies for clothing brands in our own unit in Karachi, from fabric through cut and sew, decoration, washing, quality check and packing.",
      "Start from one of the bases below or send a tech pack and we build to it.",
    ],
    points: ["Heavyweight oversized hoodies at 450+ GSM.", "Lined oversized hoodie: 350+ GSM cotton fleece with a 180 GSM jersey lining.", "Appliqué, colour-block, embroidery and screen printing.", `MOQ ${facts.moqLong}. Sampling ${facts.sampling}.`],
    sections: [
      {
        heading: "Fabric and weight",
        text: ["The fabric sets the warmth, the drape and how the hoodie takes a print or a wash. GSM (grams per square metre) is the weight; the ranges below are a rough guide and vary by mill."],
        items: [
          { name: "Brushed fleece", text: "Loops on the inside are brushed into a soft pile that traps warmth. The choice for winter and premium heavyweight hoodies. Our bases use 350+ and 450+ GSM cotton fleece." },
          { name: "French terry", text: "Smooth outside, small uncut loops inside. Lighter and more breathable than fleece, so it suits spring, autumn and warmer markets." },
          { name: "Midweight, around 300 to 350 GSM", text: "Warm enough for most of the year and easy to wear." },
          { name: "Heavyweight, 400 GSM and up", text: "A thick, structured drape that holds an oversized shape. Warmer, stiffer and heavier to ship." },
          { name: "Cotton or blend", text: "100% cotton feels soft and takes acid and mineral washes best. A cotton-polyester blend shrinks less but washes out more muted." },
        ],
      },
      {
        heading: "Fit and construction",
        items: [
          { name: "Oversized, dropped shoulder", text: "Wide body, long sleeves and a seam that sits below the shoulder. The streetwear default, and the cut of our heavyweight and lined hoodies." },
          { name: "Boxy", text: "As wide as oversized but shorter in the body, so it sits square at the hip." },
          { name: "Regular", text: "Shoulder seam on the shoulder, a little room through the body. Offered on our camo print hoodie." },
          { name: "Hood", text: "Two or three panels, single layer or lined. Our lined hoodie has a 180 GSM jersey lining." },
          { name: "Pocket", text: "Kangaroo, split pocket or none." },
          { name: "Cuffs, hem and cords", text: "Rib weight and height, drawcords with metal eyelets, or a clean hood with no cords." },
        ],
      },
      {
        heading: "Decoration",
        text: [
          "Common placements are left chest, centre front, full back, sleeve and hood. Large embroidery on heavy fleece adds stiffness, so big back pieces often mix stitching with appliqué.",
          "Screen print, puff print, DTF, embroidery, 3D puff embroidery, appliqué and colour blocking are all done in the same unit that sews the hoodie.",
        ],
      },
      {
        heading: "Shrinkage and washing",
        text: ["Cotton fleece shrinks a little in its first washes, and more if the hoodie is garment washed. We allow for it in the pattern. Wash the sample once and measure it before you approve bulk."],
      },
      {
        heading: "What to send us",
        items: [
          { name: "The garment", text: "A tech pack, a reference hoodie or clear photos front and back." },
          { name: "Fit", text: "Chest width, body length, shoulder and sleeve, or a hoodie you like to match." },
          { name: "Fabric", text: "Fleece or french terry, and the weight you want." },
          { name: "Colours and artwork", text: "Pantone codes, vector files, print size and placement." },
          { name: "Quantity", text: `Pieces per colour and size. Minimum ${facts.moqLong}.` },
        ],
      },
    ],
    reading: [
      { href: "/blog/gsm-explained-how-heavy-should-your-hoodie-be/", label: "GSM explained: how heavy should your hoodie be?" },
      { href: "/blog/best-fabric-for-hoodies-tees-and-jackets/", label: "Which fabric for which garment and season" },
      { href: "/blog/types-of-fits-clothing/", label: "Types of clothing fits: oversized, boxy, drop shoulder" },
    ],
    products: ["heavyweight-oversized-hoodie", "lined-oversized-hoodie", "applique-hoodie", "colour-block-hoodie"],
    faqs: [
      { q: "Which hoodie weights can you make?", a: "Our shelf includes 350+ and 450+ GSM fleece. Tell us another weight and we will confirm what is possible." },
      { q: "Can you match a hoodie I already have?", a: "Yes. Send it or clear photos with measurements, and we match the fit and weight on a sample." },
      { q: "Can I add my own labels?", a: "Yes. Neck labels, care labels, hang tags and packaging can all carry your brand." },
      ...order,
    ],
  },
  {
    slug: "acid-wash-manufacturer",
    label: "Acid wash garments",
    title: "Acid wash manufacturer",
    seoTitle: "Acid wash hoodie and tee manufacturer, Pakistan",
    description: `Acid and mineral wash tees, hoodies and sweatshirts for clothing brands, washed and finished in Karachi. MOQ ${facts.moq}.`,
    line: "Washed until it looks lived in.",
    clip: "acid-hoodie",
    intro: [
      "Acid and mineral washes give each piece its own broken-in surface. We cut, sew, decorate and wash for private-label brands from Karachi.",
      "Approve the wash on a sample first: every shade and fabric takes it a little differently.",
    ],
    points: ["300 GSM heavyweight and 220 GSM oversized acid-wash tees.", "Acid-wash sweatshirts and mineral-wash crews.", "Prints and embroidery planned around the wash.", `MOQ ${facts.moqLong}. Sampling ${facts.sampling}.`],
    sections: [
      {
        heading: "Washes and what they do",
        items: [
          { name: "Acid wash (on our shelf)", text: "Pumice stones soaked in a bleaching solution tumble with the garments and strip colour where they touch, leaving a marbled, high-contrast pattern. Bold and different on every piece." },
          { name: "Mineral wash (on our shelf)", text: "A softer, more even, sun-faded tone with a gentle hand. The name covers several methods, so the sample fixes the look." },
          { name: "Distressing (on our shelf)", text: "Worn edges, frayed hems and small holes, done by hand or with abrasion tools." },
          { name: "Stone wash", text: "Pumice stones without bleach. A gentle fade and a softer fabric, most common on denim. Ask us on your brief." },
          { name: "Enzyme wash", text: "Cellulase enzymes clear loose surface fibres for a softer hand and a light, clean fade. Often combined with other washes. Ask us on your brief." },
        ],
      },
      {
        heading: "Fabric and colour",
        text: [
          "100% cotton takes bleach washes best. Polyester fibres keep their colour, so a cotton-poly blend comes out muted or speckled.",
          "Dark base colours such as black, navy and deep green show the strongest contrast. Pale colours need a lighter touch. Heavier fabrics take the wash more slowly and evenly.",
        ],
      },
      {
        heading: "Print, embroidery and the wash",
        text: [
          "The order of steps changes the look. Print before the wash and the ink fades with the fabric for a vintage print. Print after the wash for a crisp graphic on a worn base.",
          "Embroidery thread has to survive the wash too. We plan the thread and the step order on the sample.",
        ],
      },
      {
        heading: "Shrinkage and fit",
        text: ["Washing shrinks and softens cotton. We cut the pattern to allow for it, so the fit you approve is the fit after the wash. Measure the washed sample, not the fabric before washing."],
      },
      {
        heading: "Care for washed garments",
        text: ["Wash cold and inside out, separately for the first few washes, and skip bleach and hot tumble drying. Put this on your care label."],
      },
    ],
    reading: [
      { href: "/blog/acid-mineral-and-distressed-washes/", label: "Acid wash vs mineral, stone and enzyme wash" },
      { href: "/blog/artwork-for-screen-printing-and-embroidery/", label: "Print before or after the wash: artwork guide" },
      { href: "/blog/best-fabric-for-hoodies-tees-and-jackets/", label: "Which fabric for which garment" },
    ],
    products: ["heavyweight-acid-wash-tee", "oversized-acid-wash-tee", "acid-wash-sweatshirt", "mineral-wash-crew"],
    faqs: [
      { q: "Will every piece look identical?", a: "No. A wash varies from piece to piece, which is part of the look. The sample sets the target." },
      { q: "Is acid wash made with acid?", a: "The classic method uses pumice stones soaked in a bleaching solution. The garments are neutralised and rinsed afterwards." },
      { q: "Can you wash a printed garment?", a: "Yes. Printing before the wash gives a faded print; printing after keeps it crisp. We agree the order on the sample." },
      ...order,
    ],
  },
  {
    slug: "reflective-jacket-manufacturer",
    label: "Reflective and heat-reactive jackets",
    title: "Reflective jacket maker",
    seoTitle: "Custom reflective and heat-reactive jackets",
    description: `Custom reflective bombers, co-ords and heat-reactive puffers for streetwear brands, made in Karachi. MOQ from 30.`,
    line: "Outerwear people film.",
    clip: "night-set",
    intro: [
      "Camo and rainbow reflective bombers, matching co-ords and heat-reactive puffers, built for streetwear drops under your own label.",
      "These are fashion garments. They are not certified high-visibility safety clothing.",
    ],
    points: ["Camo and rainbow reflective bombers.", "Reflective co-ord sets.", "Heat-reactive puffers and hybrid quilted jackets.", `MOQ ${facts.moqSpecial}. Sampling ${facts.sampling}.`],
    sections: [
      {
        heading: "How reflective fabric works",
        text: [
          "Reflective fabric carries tiny glass beads or prisms that send light straight back to its source. It looks quiet in daylight and flashes bright under a phone flash, a camera or headlights. Rainbow reflective splits that light into colours.",
          "Our camo and rainbow bombers use 3M reflective shells, and the co-ord pairs a reflective hoodie with matching cargos.",
        ],
      },
      {
        heading: "How heat-reactive fabric works",
        text: [
          "Heat-reactive (thermochromic) fabric holds pigments that change colour above a set temperature. A hand, breath or body heat shifts the colour where it touches, and it fades back as it cools. The effect is strongest in cool air, which makes it a winter piece.",
          "Our heat-reactive puffer uses an imported heat-reactive shell.",
        ],
      },
      {
        heading: "Building the jacket",
        items: [
          { name: "Shell", text: "Reflective, heat-reactive, or a woven shell for quilted and hybrid jackets." },
          { name: "Lining", text: "Custom linings in your colour or print." },
          { name: "Fill and quilting", text: "Padded puffers and quilted panels; our hybrid jacket mixes a quilted body with fleece." },
          { name: "Trims", text: "Zips, poppers, rib cuffs and hems, drawcords and pullers." },
          { name: "Branding", text: "Embroidery, patches, woven labels and reflective DTF. Heat-applied methods are tested first, because press heat can mark reflective coatings and heat-reactive pigments." },
        ],
      },
      {
        heading: "Safety ratings",
        text: ["High-visibility workwear is certified to standards such as EN ISO 20471 or ANSI/ISEA 107. Our reflective pieces are streetwear and are not certified protective clothing."],
      },
      {
        heading: "Care",
        text: ["Wash cold, gently and inside out. Skip bleach, hot tumble drying and ironing on the reflective or heat-reactive areas, and dry out of strong sun. We put the care for your exact shell on the label."],
      },
      {
        heading: "Confirm on the sample",
        items: [
          { name: "The effect", text: "In daylight, indoors and with flash; how fast the heat-reactive colour changes and returns." },
          { name: "The build", text: "Lining, fill, zips and trims." },
          { name: "The branding", text: "Which decoration the shell takes cleanly." },
        ],
      },
    ],
    reading: [
      { href: "/blog/reflective-and-heat-reactive-jackets/", label: "Reflective and heat-reactive jackets: what to know" },
      { href: "/blog/best-fabric-for-hoodies-tees-and-jackets/", label: "Nylon, polyester and other outerwear fabrics" },
    ],
    products: ["camo-reflective-bomber", "rainbow-reflective-bomber", "camo-reflective-coord", "heat-reactive-puffer"],
    faqs: [
      { q: "Are these safety rated?", a: "No. They are made for streetwear, not as certified protective clothing." },
      { q: "Does heat-reactive fabric work in hot weather?", a: "The colour change is strongest in cool air. On a hot day the surface can stay in its warm colour." },
      { q: "Can you put my logo on a reflective shell?", a: "Yes. Embroidery, patches and woven labels work on most shells; heat-applied prints are tested on the sample first." },
      ...order.map((f) => (f.q === "What is the minimum order?" ? { ...f, a: `${facts.moqSpecial}.` } : f)),
    ],
  },
  {
    slug: "print-and-embroidery",
    label: "Print and embroidery",
    title: "Print and embroidery",
    seoTitle: "Puff print and embroidery for clothing brands",
    description: `Screen print, puff print, appliqué and embroidery on garments we cut and sew in Karachi, for private-label brands. MOQ ${facts.moq}.`,
    line: "Your artwork, on our floor.",
    clip: "print-floor",
    intro: [
      "Decoration happens in the same unit that cuts and sews the garment, so placement, fabric and wash are decided together.",
      "Send the artwork and where it goes. We confirm the method on a sample.",
    ],
    points: ["Screen print, puff print and DTF.", "Embroidery and appliqué.", "Combined with washes where the artwork allows.", `MOQ ${facts.moqLong}. Sampling ${facts.sampling}.`],
    products: [],
    gallery: [
      { image: "print-koi-machine", name: "Embroidery" },
      { image: "print-koi-jacket", name: "Koi back piece" },
      { image: "print-screen", name: "Screen print" },
      { image: "print-puff", name: "Puff print" },
      { image: "print-dtf", name: "DTF print" },
    ],
    sections: [
      {
        heading: "Print methods",
        items: [
          { name: "Screen print", text: "Ink pushed through a mesh screen, one screen per colour. Bold, durable and best value when the same design runs on many pieces. Plastisol ink sits bright on top; water-based ink soaks in for a softer feel." },
          { name: "Puff print", text: "Screen-printed ink that rises when cured into a soft, raised dome. Best for chunky shapes and thick lettering." },
          { name: "High-density print", text: "Thick layers of ink with sharp, flat-topped raised edges, for crisp technical graphics." },
          { name: "DTF", text: "Full-colour artwork printed on film and heat-pressed with an adhesive. Handles photos, gradients and fine detail on cotton, polyester and blends, light or dark." },
          { name: "Reflective DTF and vinyl", text: "Reflective transfers that flash under a camera light, and cut vinyl for simple shapes." },
          { name: "Sublimation", text: "Dye that bonds into polyester with heat, for edge-to-edge prints with no feel. Needs a light polyester fabric; used on our basketball jerseys." },
          { name: "All-over print", text: "Pattern across the whole garment, such as our camo print hoodie." },
        ],
      },
      {
        heading: "Embroidery methods",
        items: [
          { name: "Flat embroidery", text: "Satin stitches for lettering and outlines, fill stitches for larger areas. Chest logos, sleeve marks and detailed centre pieces." },
          { name: "3D puff embroidery", text: "Stitches over a foam layer for a tall, rounded, shiny raised logo. Needs bold shapes and thick letters." },
          { name: "High-density embroidery", text: "Layer on layer of stitching for depth and shading, on sturdy fabric such as our duck canvas jacket." },
          { name: "Appliqué", text: "A shaped piece of fabric stitched on around its edge. Covers big areas with less weight than a solid fill." },
          { name: "Chenille", text: "A soft, looped, towel-like pile. The varsity look, for bold letters and simple shapes." },
        ],
      },
      {
        heading: "Which method for which job",
        items: [
          { name: "Big graphic, few colours, many pieces", text: "Screen print." },
          { name: "Photo or many-colour artwork", text: "DTF." },
          { name: "Polyester jersey, all-over design", text: "Sublimation." },
          { name: "Raised logo, soft feel", text: "Puff print." },
          { name: "Raised logo with shine", text: "3D puff embroidery." },
          { name: "Small premium mark", text: "Flat embroidery." },
          { name: "Large letters, varsity style", text: "Appliqué or chenille." },
        ],
      },
      {
        heading: "Artwork we need",
        items: [
          { name: "Files", text: "Vector artwork (AI, EPS, PDF or SVG), or a transparent PNG at 300 dpi at print size. Outline the fonts." },
          { name: "Colours", text: "A Pantone reference or a physical swatch for each colour." },
          { name: "Size and placement", text: "Finished width in centimetres, measured from a fixed point, such as 8 cm below the collar seam." },
          { name: "For embroidery", text: "Text at least about 6 mm tall, lines at least about 1 mm wide, and a limited number of thread colours. We digitise the stitch file." },
          { name: "On washed garments", text: "Say whether you want a faded print (printed before the wash) or a crisp one (printed after)." },
        ],
      },
    ],
    reading: [
      { href: "/blog/dtf-vs-screen-printing-vs-sublimation/", label: "DTF vs screen printing vs sublimation" },
      { href: "/blog/puff-print-vs-embroidery-vs-screen-print/", label: "Puff print vs embroidery vs screen print" },
      { href: "/blog/types-of-embroidery-on-clothes/", label: "Types of embroidery on clothes" },
      { href: "/blog/artwork-for-screen-printing-and-embroidery/", label: "How to prepare artwork for print and embroidery" },
    ],
    faqs: [
      { q: "Which method should I choose?", a: "Screen print for flat bold graphics, puff print for raised shapes, embroidery for texture. A sample settles it." },
      { q: "What file should I send?", a: "Vector artwork (AI, EPS, PDF or SVG) or a 300 dpi PNG at print size, with Pantone colours and the size in centimetres." },
      { q: "Can you print on polyester?", a: "Yes. DTF works on polyester and blends; sublimation needs light polyester." },
      ...order,
    ],
  },
  {
    slug: "denim-manufacturer",
    label: "Denim",
    title: "Denim manufacturer",
    seoTitle: "Denim and jeans manufacturer in Pakistan",
    description: `Private-label denim from Karachi: jeans and denim joggers with custom washes, fits and finishes. MOQ ${facts.moq}.`,
    line: "Your wash, your fit.",
    image: "denim-joggers",
    intro: [
      "We make private-label denim for clothing brands, with the wash, fit and finish set to your spec.",
      "Send a tech pack, a reference pair or a photo of the wash you want, and approve a sample before bulk.",
    ],
    points: ["Jeans and denim joggers.", "Custom washes, fits and finishes.", "Your labels and packaging.", `MOQ ${facts.moqLong}. Sampling ${facts.sampling}.`],
    sections: [
      {
        heading: "Denim weight and fabric",
        text: ["Denim is a woven cotton twill weighed in ounces per square yard. As a rough guide: under 12 oz is light, 12 to 16 oz is midweight (most jeans and jackets), and over 16 oz is heavyweight."],
        items: [
          { name: "Rigid", text: "100% cotton with no stretch. Stiff at first, breaks in and fades with wear." },
          { name: "Stretch", text: "A small share of elastane for comfort and a closer fit." },
          { name: "Selvedge", text: "Woven on narrow shuttle looms, with a clean, self-finished edge often shown at the hem." },
          { name: "Raw or washed", text: "Raw denim is left unwashed; most jeans are washed for a softer hand and a set colour." },
        ],
      },
      {
        heading: "Washes and finishes",
        text: ["Our denim is built with a custom wash. These are the common options; tell us the look and we sample it."],
        items: [
          { name: "Rinse", text: "A short wash that softens the fabric and sets the size while keeping the deep indigo." },
          { name: "Stone wash", text: "Tumbled with pumice for an even, worn fade." },
          { name: "Enzyme wash", text: "Enzymes soften and fade the surface with less wear on the fabric." },
          { name: "Bleach and acid wash", text: "Lighter blues and marbled contrast." },
          { name: "Whiskers, fades and rips", text: "Wear marks at the hips, thighs and knees, usually added by hand sanding or laser. Many brands have banned sandblasting because of the risk to workers' lungs." },
        ],
      },
      {
        heading: "Fits",
        items: [
          { name: "Jeans", text: "Slim, tapered, straight, relaxed, and wide or baggy. The rise, how high the waist sits, changes the fit as much as the leg." },
          { name: "Denim joggers", text: "Drawcord waist and a relaxed or cuffed leg, like our washed denim joggers." },
          { name: "Measurements to send", text: "Waist, front and back rise, hip, thigh, knee, leg opening and inseam." },
        ],
      },
      {
        heading: "Shrinkage",
        text: ["Cotton denim can shrink in its first wash. We allow for it in the pattern, so measure the washed sample against your spec."],
      },
      {
        heading: "Trims and branding",
        items: [
          { name: "Hardware", text: "Shank buttons, rivets, and a zip or button fly." },
          { name: "Branding", text: "Back patch, woven labels, embroidery and printed pocket bags." },
          { name: "Your labels", text: "Neck or waist labels, care labels, hang tags and packaging." },
        ],
      },
    ],
    reading: [
      { href: "/blog/acid-mineral-and-distressed-washes/", label: "Acid wash vs mineral, stone and enzyme wash" },
      { href: "/blog/types-of-fits-clothing/", label: "Types of fits, and how to write them into a tech pack" },
      { href: "/blog/best-fabric-for-hoodies-tees-and-jackets/", label: "Which fabric for which garment" },
    ],
    products: ["custom-denim", "washed-denim-joggers"],
    faqs: [
      { q: "Can you match a wash I have seen?", a: "Send a reference. We try it on a sample and you approve the shade before bulk." },
      { q: "Will every pair look the same?", a: "Washed denim varies a little from pair to pair. The approved sample sets the target range." },
      ...order,
    ],
  },
];
