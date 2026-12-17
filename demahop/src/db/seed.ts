import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  projects,
  properties,
  propertyCategories,
  propertyImages,
  teamMembers,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ total }] = await db
        .select({ total: count() })
        .from(propertyCategories);

      if (Number(total) > 0) {
        return;
      }

      const insertedCategories = await db
        .insert(propertyCategories)
        .values([
          {
            slug: 'architectural-villas',
            name: 'Architectural Villas',
            description:
              'Cantilevered hillside, coastal, and courtyard villas defined by structural clarity and indoor-outdoor continuity.',
            sortOrder: 1,
          },
          {
            slug: 'urban-penthouses',
            name: 'Urban Penthouses',
            description:
              'Double-height sky residences featuring bespoke natural stone, panoramic glazing, and private terraces.',
            sortOrder: 2,
          },
          {
            slug: 'private-estates',
            name: 'Private Estates',
            description:
              'Low-density limestone and timber pavilions set within expansive landscaped grounds.',
            sortOrder: 3,
          },
          {
            slug: 'boutique-developments',
            name: 'Boutique Developments',
            description:
              'Small-batch residential architecture engineered for longevity, light, and spatial restraint.',
            sortOrder: 4,
          },
        ])
        .onConflictDoNothing()
        .returning();

      const catMap = new Map<string, number>();
      for (const c of insertedCategories) {
        catMap.set(c.slug, c.id);
      }

      const seededProperties = await db
        .insert(properties)
        .values([
          {
            slug: 'the-ridge-cantilever-residence',
            title: 'The Ridge Cantilever Residence',
            subtitle: 'Board-formed concrete and warm cedar coastal pavilion (Representative Listing)',
            categoryId: catMap.get('architectural-villas') ?? null,
            listingType: 'sale',
            propertyType: 'Villa',
            status: 'Available',
            price: 6850000,
            currency: 'USD',
            location: 'Coastal Ridge · Carmel Highlands',
            neighborhood: 'Carmel Highlands',
            city: 'Carmel',
            country: 'United States',
            latitude: 36.5067,
            longitude: -121.9369,
            bedrooms: 5,
            bathrooms: 6,
            areaSqm: 680,
            lotSqm: 2450,
            yearBuilt: 2025,
            architect: 'Representative Architectural Portfolio',
            featured: true,
            summary:
              'A cantilevered residence suspended above coastal terrain with an infinity reflecting pool, disappearing steel glazing, and monolithic concrete walls.',
            description:
              'Designed around uninterrupted horizon sightlines, this two-level coastal pavilion pairs architectural board-formed concrete with Western red cedar ceiling planes. Full-height automated glass walls retract along the main living gallery, dissolving the boundary between the interior travertine hearth and the infinity reflecting terrace.\n\nNote: This listing serves as an editable representative showcase entry in the DEMAHOP catalog and can be updated or replaced from the administration dashboard.',
            amenities: [
              'Zero-Edge Reflecting Pool',
              'Retractable Floor-to-Ceiling Glazing',
              'Geothermal Radiant Flooring',
              'Private Guest Pavilion',
              'Temperature-Controlled Wine Vault',
              'Integrated Solar & Battery Microgrid',
            ],
            highlights: [
              '18-meter clear-span living gallery overlooking coastal bluffs',
              'Hand-troweled lime plaster and honed basalt masonry throughout',
              'Direct private driveway court with enclosed three-car gallery',
            ],
            floorPlans: [
              {
                level: 'Main Living Level',
                areaSqm: 410,
                rooms: [
                  'Cantilevered Living Gallery',
                  'Sculptural Culinary Kitchen',
                  'Dining Terrace & Reflecting Pool',
                  'Primary Suite & Limestone Bath',
                ],
                description:
                  'Primary entertaining plane anchored by a monolithic fireplace and panoramic coastal glazing.',
              },
              {
                level: 'Lower Garden Level',
                areaSqm: 270,
                rooms: [
                  'Four En-Suite Guest Quarters',
                  'Private Study & Archive Library',
                  'Wine Room & Wellness Studio',
                  'Shaded Courtyard Loggia',
                ],
                description:
                  'Quiet sleeping wing opening directly onto native coastal meadow terraces.',
              },
            ],
            heroImage: '/images/hero_cantilever_residence_1795982612211.jpg',
          },
          {
            slug: 'courtyard-twilight-villa',
            title: 'Courtyard Steel & Lime Villa',
            subtitle: 'Blackened steel fenestration and serene water courtyard (Representative Listing)',
            categoryId: catMap.get('architectural-villas') ?? null,
            listingType: 'sale',
            propertyType: 'Villa',
            status: 'Available',
            price: 5400000,
            currency: 'USD',
            location: 'Cap Martinet · Coastal Enclave',
            neighborhood: 'Cap Martinet',
            city: 'Ibiza',
            country: 'Spain',
            latitude: 38.9165,
            longitude: 1.4664,
            bedrooms: 4,
            bathrooms: 5,
            areaSqm: 560,
            lotSqm: 1850,
            yearBuilt: 2024,
            architect: 'Representative Architectural Portfolio',
            featured: true,
            summary:
              'Minimalist white stucco planes framed by custom blackened steel glazing around an L-shaped reflecting lap pool and mature olive trees.',
            description:
              'Organized around a sheltered water courtyard, this residence balances sculptural privacy from the street with luminous double-height living spaces facing the horizon. Custom thermal-break steel window mullions frame twilight sea views while travertine stone pavers extend seamlessly from the interior salon to the pool deck.\n\nNote: Editable representative portfolio entry.',
            amenities: [
              'L-Shaped Infinity Lap Pool',
              'Double-Height Blackened Steel Atrium',
              'Travertine Stone Terraces',
              'Outdoor Culinary Pavilion',
              'Acoustic Cinema Lounge',
              'Smart Architectural Lighting System',
            ],
            highlights: [
              'Double-height central atrium maximizing natural cross-ventilation',
              'Mature olive grove courtyard with architectural dusk illumination',
              'Private rooftop sunset deck with unobstructed sea horizon',
            ],
            floorPlans: [
              {
                level: 'Ground Courtyard Level',
                areaSqm: 340,
                rooms: [
                  'Double-Height Salon',
                  'Bespoke Oak Kitchen',
                  'Shaded Dining Pergola',
                  'Poolside Guest Suite',
                ],
                description:
                  'Flowing indoor-outdoor ground plane wrapping the travertine lap pool.',
              },
              {
                level: 'Upper Mezzanine',
                areaSqm: 220,
                rooms: [
                  'Primary Horizon Suite',
                  'Two En-Suite Bedrooms',
                  'Private Dressing Gallery',
                ],
                description:
                  'Elevated private wing overlooking the double-height living volume and sea.',
              },
            ],
            heroImage: '/images/villa_courtyard_exterior_1795982612093.jpg',
          },
          {
            slug: 'tribeca-travertine-penthouse',
            title: 'Double-Height Travertine Penthouse',
            subtitle: 'Skyline loft residence with mezzanine gallery (Representative Listing)',
            categoryId: catMap.get('urban-penthouses') ?? null,
            listingType: 'sale',
            propertyType: 'Penthouse',
            status: 'Available',
            price: 8950000,
            currency: 'USD',
            location: 'North Tribeca · Manhattan',
            neighborhood: 'Tribeca',
            city: 'New York',
            country: 'United States',
            latitude: 40.7209,
            longitude: -74.0094,
            bedrooms: 4,
            bathrooms: 4,
            areaSqm: 445,
            lotSqm: null,
            yearBuilt: 2025,
            architect: 'Representative Architectural Portfolio',
            featured: true,
            summary:
              'A sun-drenched corner penthouse anchored by a six-meter honed travertine chimney mass, wide-plank European oak floors, and mezzanine library.',
            description:
              'Commanding wraparound skyline exposure through six-meter industrial-grade acoustic glazing, this duplex penthouse pairs museum-grade spatial volume with tactile residential warmth. A monolithic vein-cut travertine hearth anchors the double-height salon, while an architectural glass-balustrade mezzanine houses a quiet study and primary suite.\n\nNote: Editable representative portfolio entry.',
            amenities: [
              'Private Keyed Elevator Landing',
              'Six-Meter Honed Travertine Hearth',
              'Mezzanine Library & Study',
              'Landscaped Sky Loggia',
              '24-Hour Concierge & Valet Garage',
              'Acoustic Triple-Pane Curtain Wall',
            ],
            highlights: [
              '6.2-meter ceiling height in the corner great room',
              'Wide-plank fumed European oak flooring with radiant heating',
              'Custom integrated bronze architectural hardware throughout',
            ],
            floorPlans: [
              {
                level: 'Lower Duplex Level',
                areaSqm: 285,
                rooms: [
                  'Corner Great Room',
                  'Travertine Kitchen & Pantry',
                  'Formal Dining Gallery',
                  'Two Guest Suites',
                ],
                description:
                  'Corner entertaining floor bathed in southern and western daylight.',
              },
              {
                level: 'Upper Mezzanine Level',
                areaSqm: 160,
                rooms: [
                  'Primary Skyline Suite',
                  'Mezzanine Overview Library',
                  'Spa Bath in Honed Limestone',
                ],
                description:
                  'Elevated retreat overlooking the double-height living gallery.',
              },
            ],
            heroImage: '/images/penthouse_living_interior_1795982612860.jpg',
          },
          {
            slug: 'cypress-limestone-estate-pavilion',
            title: 'Cypress & Limestone Pavilion Estate',
            subtitle: 'Single-level stone sanctuary with bronze framing (Representative Listing)',
            categoryId: catMap.get('private-estates') ?? null,
            listingType: 'sale',
            propertyType: 'Estate',
            status: 'Reserved',
            price: 4950000,
            currency: 'USD',
            location: 'Val dOrcia Hills · Tuscany',
            neighborhood: 'San Quirico',
            city: 'Siena',
            country: 'Italy',
            latitude: 43.0574,
            longitude: 11.6054,
            bedrooms: 4,
            bathrooms: 4,
            areaSqm: 510,
            lotSqm: 6200,
            yearBuilt: 2024,
            architect: 'Representative Architectural Portfolio',
            featured: true,
            summary:
              'Dry-stacked local limestone walls and patinated bronze glazing set amid cypress groves and a dark-tiled lap pool.',
            description:
              'Conceived as a quiet contemporary counterpoint to its surrounding rolling hills, this single-story pavilion relies on honest regional stone, clerestory daylighting, and deep shaded porticoes. Every primary room opens directly to lavender terraces and a serene lap pool reflecting the evening sky.\n\nNote: Editable representative portfolio entry.',
            amenities: [
              'Heated Basalt Lap Pool',
              'Covered Outdoor Summer Kitchen',
              'Clerestory Architectural Daylighting',
              '6,200 m² Private Olive & Cypress Grounds',
              'Geothermal Climate Control',
              'Detached Studio Guest House',
            ],
            highlights: [
              'Locally quarried limestone masonry with zero visible structural seams',
              'Patinated bronze sliding walls opening completely to the pool terrace',
              'Passive solar orientation for year-round thermal comfort',
            ],
            floorPlans: [
              {
                level: 'Single-Level Pavilion',
                areaSqm: 510,
                rooms: [
                  'Central Clerestory Living Room',
                  'Limestone Kitchen & Wine Cellar',
                  'Covered Dining Portico',
                  'Primary Wing & Three Garden Suites',
                ],
                description:
                  'Horizontal single-plane living connecting interior rooms directly to surrounding gardens.',
              },
            ],
            heroImage: '/images/pavilion_glass_estate_1795982612229.jpg',
          },
          {
            slug: 'terrastet-garden-residence-4b',
            title: 'The Terrastet Garden Residence',
            subtitle: 'Terraced travertine boutique residence for lease (Representative Listing)',
            categoryId: catMap.get('boutique-developments') ?? null,
            listingType: 'rent',
            propertyType: 'Residence',
            status: 'Available',
            price: 22500,
            currency: 'USD',
            location: 'South Yarra · Botanical Precinct',
            neighborhood: 'South Yarra',
            city: 'Melbourne',
            country: 'Australia',
            latitude: -37.8387,
            longitude: 144.9912,
            bedrooms: 3,
            bathrooms: 3,
            areaSqm: 320,
            lotSqm: null,
            yearBuilt: 2025,
            architect: 'Representative Architectural Portfolio',
            featured: false,
            summary:
              'Full-floor terraced apartment featuring wraparound planted balconies, bronze architectural screening, and quiet botanical park proximity.',
            description:
              'Located within a low-rise travertine residential building, Residence 4B spans an entire corner wing with wraparound landscaped terraces maintained year-round. Interiors feature natural oak joinery, fluted stone islands, and dedicated lift access.\n\nNote: Editable representative portfolio entry.',
            amenities: [
              'Wraparound Landscaped Private Terrace',
              'Direct Lift Lobby Entry',
              'Two Underground EV-Ready Bays',
              'Residents Architectural Library',
              'Building Concierge Service',
              'Hydronic Underfloor Heating',
            ],
            highlights: [
              'Three-aspect natural daylight exposure across living and dining zones',
              'Integrated planter beds engineered with automated micro-irrigation',
              'Short walk to botanical gardens and neighborhood galleries',
            ],
            floorPlans: [
              {
                level: 'Fourth Floor Corner Wing',
                areaSqm: 320,
                rooms: [
                  'Corner Living & Dining Pavilion',
                  'Sculpted Stone Kitchen',
                  'Wraparound Landscaped Terrace',
                  'Three En-Suite Bedrooms',
                ],
                description:
                  'Single-level residence wrapped on three sides by deep planted balconies.',
              },
            ],
            heroImage: '/images/architectural_development_aerial_1795982612727.jpg',
          },
          {
            slug: 'skyline-mezzanine-lease-penthouse',
            title: 'The Gallery Loft Leasehold',
            subtitle: 'Furnished architectural sky residence (Representative Listing)',
            categoryId: catMap.get('urban-penthouses') ?? null,
            listingType: 'rent',
            propertyType: 'Penthouse',
            status: 'Available',
            price: 19000,
            currency: 'USD',
            location: 'Mayfair Border · Marylebone',
            neighborhood: 'Marylebone',
            city: 'London',
            country: 'United Kingdom',
            latitude: 51.5175,
            longitude: -0.1526,
            bedrooms: 3,
            bathrooms: 3,
            areaSqm: 295,
            lotSqm: null,
            yearBuilt: 2024,
            architect: 'Representative Architectural Portfolio',
            featured: false,
            summary:
              'Turnkey architectural residence available for long-term lease, curated with travertine stone surfaces, bespoke seating, and sunlit double-height windows.',
            description:
              'Offered fully curated for discerning international residents seeking immediate architectural quality, this upper-floor duplex pairs double-height reception rooms with serene private bedrooms and acoustic glazing above the city.\n\nNote: Editable representative portfolio entry.',
            amenities: [
              'Turnkey Curated Furnishings',
              'Double-Height Reception Volume',
              'Acoustic Triple Glazing',
              '24-Hour Porter & Security',
              'Private Wine & Art Storage',
            ],
            highlights: [
              'Curated natural material palette of travertine, linen, and fumed oak',
              'Flexible 12-to-36-month residential lease terms',
            ],
            floorPlans: [
              {
                level: 'Reception & Mezzanine',
                areaSqm: 295,
                rooms: [
                  'Double-Height Living Room',
                  'Dining Alcove & Kitchen',
                  'Upper Primary Bedroom & Study',
                ],
                description:
                  'Open gallery-scale living with elevated mezzanine sleeping quarters.',
              },
            ],
            heroImage: '/images/penthouse_living_interior_1795982612860.jpg',
          },
        ])
        .onConflictDoNothing()
        .returning();

      const galleryPairs = [
        {
          matchSlug: 'the-ridge-cantilever-residence',
          images: [
            {
              url: '/images/hero_cantilever_residence_1795982612211.jpg',
              caption: 'Cantilevered Coastal Facade & Reflecting Pool',
              altText: 'Cantilevered concrete and glass coastal residence above infinity pool',
              sortOrder: 1,
            },
            {
              url: '/images/penthouse_living_interior_1795982612860.jpg',
              caption: 'Main Living Gallery & Travertine Hearth',
              altText: 'Minimalist double-height living room with travertine fireplace',
              sortOrder: 2,
            },
            {
              url: '/images/pavilion_glass_estate_1795982612229.jpg',
              caption: 'Evening Poolside Pavilion Terrace',
              altText: 'Limestone and glass pavilion overlooking lap pool at sunset',
              sortOrder: 3,
            },
          ],
        },
        {
          matchSlug: 'courtyard-twilight-villa',
          images: [
            {
              url: '/images/villa_courtyard_exterior_1795982612093.jpg',
              caption: 'Twilight Courtyard & Infinity Lap Pool',
              altText: 'Modern white villa with blackened steel windows at dusk',
              sortOrder: 1,
            },
            {
              url: '/images/penthouse_living_interior_1795982612860.jpg',
              caption: 'Double-Height Salon Interior',
              altText: 'Sunlit minimalist living room with oak floors',
              sortOrder: 2,
            },
          ],
        },
        {
          matchSlug: 'tribeca-travertine-penthouse',
          images: [
            {
              url: '/images/penthouse_living_interior_1795982612860.jpg',
              caption: 'Double-Height Great Room & Mezzanine',
              altText: 'Double-height penthouse interior overlooking city skyline',
              sortOrder: 1,
            },
            {
              url: '/images/architectural_development_aerial_1795982612727.jpg',
              caption: 'Terraced Architectural Exterior',
              altText: 'Boutique travertine residential building exterior',
              sortOrder: 2,
            },
          ],
        },
        {
          matchSlug: 'cypress-limestone-estate-pavilion',
          images: [
            {
              url: '/images/pavilion_glass_estate_1795982612229.jpg',
              caption: 'Limestone Pavilion & Cypress Grounds',
              altText: 'Limestone and bronze architectural pavilion with lap pool',
              sortOrder: 1,
            },
            {
              url: '/images/hero_cantilever_residence_1795982612211.jpg',
              caption: 'Horizon Terrace Perspective',
              altText: 'Modernist residence overlooking hills',
              sortOrder: 2,
            },
          ],
        },
        {
          matchSlug: 'terrastet-garden-residence-4b',
          images: [
            {
              url: '/images/architectural_development_aerial_1795982612727.jpg',
              caption: 'Terraced Travertine Building Facade',
              altText: 'Boutique residential building with planted balconies',
              sortOrder: 1,
            },
            {
              url: '/images/penthouse_living_interior_1795982612860.jpg',
              caption: 'Corner Living Gallery',
              altText: 'Minimalist interior with wide oak flooring',
              sortOrder: 2,
            },
          ],
        },
        {
          matchSlug: 'skyline-mezzanine-lease-penthouse',
          images: [
            {
              url: '/images/penthouse_living_interior_1795982612860.jpg',
              caption: 'Sunlit Reception Room',
              altText: 'Minimalist penthouse living room',
              sortOrder: 1,
            },
            {
              url: '/images/villa_courtyard_exterior_1795982612093.jpg',
              caption: 'Evening Architectural Study',
              altText: 'Contemporary residence at dusk',
              sortOrder: 2,
            },
          ],
        },
      ];

      for (const prop of seededProperties) {
        const match = galleryPairs.find((g) => g.matchSlug === prop.slug);
        if (match) {
          await db.insert(propertyImages).values(
            match.images.map((img) => ({
              propertyId: prop.id,
              url: img.url,
              caption: img.caption,
              altText: img.altText,
              sortOrder: img.sortOrder,
            }))
          );
        }
      }

      await db
        .insert(projects)
        .values([
          {
            slug: 'the-terrastet-residences',
            title: 'The Terrastet Residences',
            location: 'South Yarra · Botanical Precinct',
            category: 'Multi-Residence Boutique Development',
            completionStatus: 'Completed',
            completionYear: '2025',
            totalUnits: 18,
            architect: 'DEMAHOP Partner Studio (Representative)',
            heroImage: '/images/architectural_development_aerial_1795982612727.jpg',
            galleryImages: [
              '/images/architectural_development_aerial_1795982612727.jpg',
              '/images/penthouse_living_interior_1795982612860.jpg',
            ],
            summary:
              'Eighteen full-width travertine and bronze residences terraced around cascading native gardens.',
            description:
              'Conceived to bring single-home privacy into a mid-rise urban footprint, The Terrastet steps back at each floor to form deep planted terraces. Every residence is organized around a central natural stone core with acoustic separation and cross-flow daylighting.\n\nNote: Representative architectural development showcase.',
            details: {
              'Facade Material': 'Vein-Cut Roman Travertine & Bronze',
              'Structure': 'Post-Tensioned Architectural Concrete',
              'Landscape': 'Integrated Cascading Terrace Planters',
              'Energy Profile': 'All-Electric Solar & Heat Recovery',
            },
            featured: true,
          },
          {
            slug: 'headland-horizon-collection',
            title: 'Headland Horizon Collection',
            location: 'Coastal Ridge · Carmel Highlands',
            category: 'Coastal Villa Enclave',
            completionStatus: 'In Development',
            completionYear: '2026',
            totalUnits: 6,
            architect: 'DEMAHOP Advisory & Partners (Representative)',
            heroImage: '/images/hero_cantilever_residence_1795982612211.jpg',
            galleryImages: [
              '/images/hero_cantilever_residence_1795982612211.jpg',
              '/images/pavilion_glass_estate_1795982612229.jpg',
            ],
            summary:
              'Six low-slung cantilevered residences anchored into coastal granite bluffs with unobstructed Pacific horizons.',
            description:
              'Each site within the Headland Horizon Collection was surveyed for wind shelter, solar path, and natural drainage before positioning its cantilevered living volume. Board-formed concrete retaining walls echo the surrounding coastal geology while cedar soffits soften interior acoustics.\n\nNote: Representative architectural development showcase.',
            details: {
              'Site Density': '6 Private Parcels over 4.2 Hectares',
              'Primary Materials': 'Board-Formed Concrete & Western Red Cedar',
              'Glazing': 'Marine-Grade Minimalist Steel Frames',
              'Estimated Handover': 'Q4 2026',
            },
            featured: true,
          },
          {
            slug: 'val-dorcia-stone-pavilions',
            title: 'Val dOrcia Stone Pavilions',
            location: 'San Quirico · Tuscany',
            category: 'Countryside Estate Collection',
            completionStatus: 'Upcoming',
            completionYear: '2027',
            totalUnits: 4,
            architect: 'DEMAHOP Advisory & Partners (Representative)',
            heroImage: '/images/pavilion_glass_estate_1795982612229.jpg',
            galleryImages: [
              '/images/pavilion_glass_estate_1795982612229.jpg',
              '/images/villa_courtyard_exterior_1795982612093.jpg',
            ],
            summary:
              'Four private limestone and bronze countryside estates surrounded by heritage olive groves.',
            description:
              'Designed with strict respect for agricultural zoning and historic topography, these four low-profile pavilions pair reclaimed local limestone with modern structural spans and zero-edge lap pools.\n\nNote: Representative architectural development showcase.',
            details: {
              'Lot Sizes': '5,500 m² to 8,000 m² Private Grounds',
              'Architecture': 'Single-Level Pavilion Typology',
              'Stonework': 'Hand-Dressed Local Travertine & Limestone',
              'Availability': 'Private Pre-Release Registration',
            },
            featured: false,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(teamMembers)
        .values([
          {
            slug: 'claire-beaumont-placeholder',
            name: 'Claire Beaumont (Placeholder Profile)',
            role: 'Managing Partner · Architectural Brokerage',
            department: 'Leadership & Private Client Advisory',
            bio: 'Leads private residential acquisitions and architectural representation at DEMAHOP. Replace this placeholder biography with actual leadership credentials in the Admin Dashboard.',
            portraitUrl: '/images/principal_architect_portrait_1795982614394.jpg',
            email: 'advisory@demahop.example',
            linkedinUrl: null,
            sortOrder: 1,
            isPlaceholder: true,
          },
          {
            slug: 'henrik-solberg-placeholder',
            name: 'Henrik Solberg (Placeholder Profile)',
            role: 'Director of Development & Design Strategy',
            department: 'Development Advisory',
            bio: 'Advises institutional and private developers on residential programming, material specification, and architectural positioning. Editable placeholder profile.',
            portraitUrl: null,
            email: 'developments@demahop.example',
            linkedinUrl: null,
            sortOrder: 2,
            isPlaceholder: true,
          },
          {
            slug: 'amara-osei-placeholder',
            name: 'Amara Osei (Placeholder Profile)',
            role: 'Head of Investment & Portfolio Advisory',
            department: 'Investment Advisory',
            bio: 'Oversees cross-border residential valuation, buyer representation, and long-term asset stewardship. Editable placeholder profile.',
            portraitUrl: null,
            email: 'investments@demahop.example',
            linkedinUrl: null,
            sortOrder: 3,
            isPlaceholder: true,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(articles)
        .values([
          {
            slug: 'architecture-of-daylight-and-cantilever',
            title: 'The Architecture of Daylight and Structural Calm',
            category: 'Architecture & Design',
            excerpt:
              'Why restrained material palettes—board-formed concrete, honed travertine, and cedar—endure far beyond seasonal luxury trends.',
            content:
              'Across contemporary residential architecture, the most memorable homes rarely rely on ornamental excess. Instead, spatial clarity emerges from how structure frames daylight, air, and surrounding topography.\n\nWhen cantilevered concrete planes shelter deep timber soffits, interior glare softens naturally while glazing opens wide to coastal or garden horizons. Tactile finishes such as vein-cut travertine and lime plaster reward closer inspection and develop patina over decades rather than feeling dated within a season.\n\nAt DEMAHOP, our curation prioritizes properties whose architectural bones—proportion, orientation, acoustic isolation, and daylighting—hold intrinsic value regardless of market cycles.',
            coverImage: '/images/hero_cantilever_residence_1795982612211.jpg',
            authorName: 'DEMAHOP Editorial Desk',
            authorRole: 'Architecture & Curation',
            readTimeMinutes: 5,
            publishedAt: 'November 2026',
            featured: true,
          },
          {
            slug: 'evaluating-boutique-residential-developments',
            title: 'Evaluating Boutique Residential Developments Before Completion',
            category: 'Property Guides',
            excerpt:
              'Key architectural, acoustic, and orientation criteria to examine when acquiring off-plan or newly completed multi-residence homes.',
            content:
              'Acquiring within a boutique development requires looking past staged renderings and examining structural fundamentals. Floorplate depth, dual-aspect cross-ventilation, slab thickness for acoustic privacy, and service core placement define daily livability.\n\nEqually vital is long-term building stewardship: sustainable mechanical systems, durable stone or brick facades that weather gracefully, and proportional terrace drainage and irrigation.\n\nOur acquisition advisors review architectural drawings, specification schedules, and developer track records alongside private buyers before any commitment is made.',
            coverImage: '/images/architectural_development_aerial_1795982612727.jpg',
            authorName: 'DEMAHOP Advisory',
            authorRole: 'Acquisition Strategy',
            readTimeMinutes: 6,
            publishedAt: 'October 2026',
            featured: true,
          },
          {
            slug: 'material-longevity-travertine-bronze-oak',
            title: 'Material Longevity: Travertine, Bronze, and Wide-Plank Oak',
            category: 'Market Insights',
            excerpt:
              'How honest natural materials influence both residential livability and long-term capital preservation.',
            content:
              'Discerning buyers increasingly distinguish between surface styling and architectural substance. Natural stone with solid thickness, patinated architectural bronze, and kiln-dried European oak can be maintained and refinished over generations.\n\nProperties built with authentic, repairable assemblies consistently command stronger buyer confidence during private resale evaluations.',
            coverImage: '/images/penthouse_living_interior_1795982612860.jpg',
            authorName: 'DEMAHOP Editorial Desk',
            authorRole: 'Market Research',
            readTimeMinutes: 4,
            publishedAt: 'September 2026',
            featured: false,
          },
        ])
        .onConflictDoNothing();
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}
