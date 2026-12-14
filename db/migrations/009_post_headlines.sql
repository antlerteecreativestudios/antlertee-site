-- New headlines (14 Dec 2026): title, search title and summary for each post.
-- Only posts whose title is still the old one change, so edits made in the admin are kept.

UPDATE posts SET title = $s$Oversized, boxy or drop shoulder? The fit guide to read before your first sample$s$, summary = $s$What each fit really means, which ones suit tees, hoodies and bottoms, and the measurements to send so the factory cuts the fit you have in your head.$s$, seo_title = $s$Oversized vs boxy vs drop shoulder: fit guide$s$, updated_at = now()
WHERE slug = $s$types-of-fits-clothing$s$ AND title = $s$Types of clothing fits: oversized, boxy, drop shoulder and the rest$s$;

UPDATE posts SET title = $s$Great design, wrong fabric? Which fabric to use for hoodies, tees and jackets$s$, summary = $s$Jersey, french terry, fleece, denim, canvas and shells: how each one feels, the garment it suits, cotton or blend, and what to pick for each season.$s$, seo_title = $s$Best fabric for hoodies, tees and jackets$s$, updated_at = now()
WHERE slug = $s$best-fabric-for-hoodies-tees-and-jackets$s$ AND title = $s$Which fabric for which garment: jersey, french terry, fleece, denim and shells$s$;

UPDATE posts SET title = $s$DTF vs screen printing vs sublimation: which print lasts on your garments?$s$, summary = $s$How each method works, how it feels and holds up, which fabrics it needs, and which one fits your design and order size.$s$, seo_title = $s$DTF vs screen printing vs sublimation$s$, updated_at = now()
WHERE slug = $s$dtf-vs-screen-printing-vs-sublimation$s$ AND title = $s$DTF vs screen printing vs sublimation: which print for your garments$s$;

UPDATE posts SET title = $s$Flat, 3D puff, appliqué or chenille? Choosing embroidery that makes your logo stand out$s$, summary = $s$Six embroidery styles: what each one looks like, when it works best, and how to prepare artwork so the stitched logo looks as sharp as the file.$s$, seo_title = $s$Types of embroidery: flat, 3D puff, chenille$s$, updated_at = now()
WHERE slug = $s$types-of-embroidery-on-clothes$s$ AND title = $s$Types of embroidery on clothes: flat, 3D puff, appliqué and chenille$s$;

UPDATE posts SET title = $s$Send the right file once: artwork prep for screen printing, DTF and embroidery$s$, summary = $s$File types, sizes, colour references and placement notes in one checklist, so your design prints or stitches right first time and you skip a resample.$s$, seo_title = $s$Artwork files for screen printing and embroidery$s$, updated_at = now()
WHERE slug = $s$artwork-for-screen-printing-and-embroidery$s$ AND title = $s$How to prepare artwork for screen printing, DTF and embroidery$s$;

UPDATE posts SET title = $s$How to find a clothing manufacturer you can trust: where to look and what to ask$s$, summary = $s$Where to look, the questions that separate a good factory from a bad one, the red flags to spot before you pay, and why you should sample two or three.$s$, seo_title = $s$How to find a clothing manufacturer (checklist)$s$, updated_at = now()
WHERE slug = $s$how-to-find-a-clothing-manufacturer$s$ AND title = $s$How to find a clothing manufacturer for your brand (and what to ask)$s$;

UPDATE posts SET title = $s$Puff print, embroidery or screen print? Pick the right one before you sample$s$, summary = $s$How the three most asked-for decorations differ in look, feel, durability and artwork, plus puff print vs 3D puff embroidery, so you choose once.$s$, seo_title = $s$Puff print vs embroidery vs screen print$s$, updated_at = now()
WHERE slug = $s$puff-print-vs-embroidery-vs-screen-print$s$ AND title = $s$Puff print vs embroidery vs screen print: which one for your drop$s$;

UPDATE posts SET title = $s$How to start a clothing brand in Pakistan: 8 steps from idea to your first boxed drop$s$, summary = $s$Pick a product, lock fabric and fit, write a tech pack, sample, then order only what you can sell. The steps, and the costs beyond the garment.$s$, seo_title = $s$How to start a clothing brand in Pakistan$s$, updated_at = now()
WHERE slug = $s$how-to-start-a-clothing-brand-in-pakistan$s$ AND title = $s$How to start a clothing brand in Pakistan: the manufacturing side$s$;

UPDATE posts SET title = $s$Reflective and heat-reactive jackets: how they work and what to check before you order$s$, summary = $s$How reflective and heat-reactive fabrics work, fashion reflective vs safety wear, how to care for them, and what to confirm on the sample before bulk.$s$, seo_title = $s$Custom reflective and heat-reactive jackets$s$, updated_at = now()
WHERE slug = $s$reflective-and-heat-reactive-jackets$s$ AND title = $s$Reflective and heat-reactive jackets: what to know before you order$s$;

UPDATE posts SET title = $s$Free tech pack template for clothing (PDF): fill it in without a designer$s$, summary = $s$The 8 sections every clothing tech pack needs, extra details for hoodies and tees, a free PDF, and an online builder that does it in about three minutes.$s$, seo_title = $s$Free tech pack template for clothing (PDF)$s$, updated_at = now()
WHERE slug = $s$free-tech-pack-template-clothing$s$ AND title = $s$Free tech pack template for clothing: the 8 sections and how to fill them$s$;

UPDATE posts SET title = $s$Factory minimum too high? What MOQ means and how to start with a small order$s$, summary = $s$Why factories set minimums, what pushes them up, what drives the price per piece, and practical ways a new brand can launch with a small first run.$s$, seo_title = $s$What is MOQ in clothing? How to start small$s$, updated_at = now()
WHERE slug = $s$what-is-moq-clothing-manufacturing$s$ AND title = $s$What is MOQ in clothing manufacturing, and how to start with a small order$s$;

UPDATE posts SET title = $s$What goes in a tech pack: the 8 details a factory needs, and what you can leave to us$s$, summary = $s$The details a factory needs to quote and sample your garment, the mistakes that cost a second sample, and what you do not have to solve on your own.$s$, seo_title = $s$What goes in a tech pack (checklist)$s$, updated_at = now()
WHERE slug = $s$what-goes-in-a-tech-pack$s$ AND title = $s$What goes in a tech pack (and what you can leave to us)$s$;

UPDATE posts SET title = $s$Is 320 GSM good for a hoodie? How heavy your hoodie and tee should be$s$, summary = $s$What GSM tells you and what it doesn't, the best weights for tees, hoodies and sweatshirts, when heavier is the wrong call, and how to check it yourself.$s$, seo_title = $s$Best GSM for hoodies and t-shirts, explained$s$, updated_at = now()
WHERE slug = $s$gsm-explained-how-heavy-should-your-hoodie-be$s$ AND title = $s$GSM explained: how heavy should your hoodie (and tee) be?$s$;

UPDATE posts SET title = $s$Acid wash vs mineral, stone and enzyme wash: how to get the vintage look you want$s$, summary = $s$What each wash does to the fabric, how they compare side by side, distressing, and what to plan before you pick one for your drop.$s$, seo_title = $s$Acid wash vs mineral, stone and enzyme wash$s$, updated_at = now()
WHERE slug = $s$acid-mineral-and-distressed-washes$s$ AND title = $s$Acid wash vs mineral, stone and enzyme wash: what each one does$s$;

UPDATE posts SET title = $s$From sample to bulk: what happens after you message a factory, step by step$s$, summary = $s$The five steps from first message to boxed garments, the decisions you make at each one, and what to check on the sample before you approve bulk.$s$, seo_title = $s$From sample to bulk order: how it works$s$, updated_at = now()
WHERE slug = $s$from-sample-to-bulk$s$ AND title = $s$From sample to bulk: how a private-label order runs$s$;

-- New blog covers: sharp 3:2 photos from the original Drive shoots. Only posts still on their old cover change.
UPDATE posts SET image = $s$blog-fits$s$, updated_at = now() WHERE slug = $s$types-of-fits-clothing$s$ AND image = $s$tee-boxy$s$;
UPDATE posts SET image = $s$blog-fabric$s$, updated_at = now() WHERE slug = $s$best-fabric-for-hoodies-tees-and-jackets$s$ AND image = $s$factory-knitting$s$;
UPDATE posts SET image = $s$blog-print-methods$s$, updated_at = now() WHERE slug = $s$dtf-vs-screen-printing-vs-sublimation$s$ AND image = $s$print-dtf$s$;
UPDATE posts SET image = $s$blog-embroidery$s$, updated_at = now() WHERE slug = $s$types-of-embroidery-on-clothes$s$ AND image = $s$print-koi-machine$s$;
UPDATE posts SET image = $s$blog-artwork$s$, updated_at = now() WHERE slug = $s$artwork-for-screen-printing-and-embroidery$s$ AND image = $s$print-screen$s$;
UPDATE posts SET image = $s$blog-find-manufacturer$s$, updated_at = now() WHERE slug = $s$how-to-find-a-clothing-manufacturer$s$ AND image = $s$factory-screen-line$s$;
UPDATE posts SET image = $s$blog-puff-embroidery-screen$s$, updated_at = now() WHERE slug = $s$puff-print-vs-embroidery-vs-screen-print$s$ AND image = $s$print-puff$s$;
UPDATE posts SET image = $s$blog-start-brand$s$, updated_at = now() WHERE slug = $s$how-to-start-a-clothing-brand-in-pakistan$s$ AND image = $s$hoodie-heavyweight$s$;
UPDATE posts SET image = $s$blog-reflective$s$, updated_at = now() WHERE slug = $s$reflective-and-heat-reactive-jackets$s$ AND image = $s$puffer-heat-worn$s$;
UPDATE posts SET image = $s$blog-tech-pack-template$s$, updated_at = now() WHERE slug = $s$free-tech-pack-template-clothing$s$ AND image = $s$factory-own-label$s$;
UPDATE posts SET image = $s$blog-moq$s$, updated_at = now() WHERE slug = $s$what-is-moq-clothing-manufacturing$s$ AND image = $s$factory-colours$s$;
UPDATE posts SET image = $s$blog-tech-pack$s$, updated_at = now() WHERE slug = $s$what-goes-in-a-tech-pack$s$ AND image = $s$factory-own-label$s$;
UPDATE posts SET image = $s$blog-gsm$s$, updated_at = now() WHERE slug = $s$gsm-explained-how-heavy-should-your-hoodie-be$s$ AND image = $s$hoodie-heavyweight$s$;
UPDATE posts SET image = $s$blog-washes$s$, updated_at = now() WHERE slug = $s$acid-mineral-and-distressed-washes$s$ AND image = $s$sweat-acid$s$;
UPDATE posts SET image = $s$blog-sample-to-bulk$s$, updated_at = now() WHERE slug = $s$from-sample-to-bulk$s$ AND image = $s$factory-bulk-boxes$s$;
