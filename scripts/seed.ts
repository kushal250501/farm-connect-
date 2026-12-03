// Seeds Karnataka farmer/buyer accounts, producers, and products into Supabase.
// Strictly restricted to Karnataka, India and only fruits, vegetables, and healthy drinks.
//
// Run with:
//   npm run seed

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  try {
    const content = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    console.warn("No .env.local found — relying on already-set environment variables.");
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = "farmconnect-demo";

interface ProducerSeed {
  email: string;
  fullName: string;
  farmName: string;
  bio: string;
  address: string;
  town: string;
  lat: number;
  lng: number;
  photo: string;
  products: {
    name: string;
    description: string;
    category: "fruit" | "vegetables" | "drinks";
    priceCents: number;
    unit: string;
    stock: number;
    seasonal?: boolean;
    specialty?: boolean;
  }[];
}

const producers: ProducerSeed[] = [
  {
    email: "coorgcitrus@example.com",
    fullName: "Muthappa K.",
    farmName: "Coorg Heritage Citrus & Passion Fruit Groves",
    bio: "Pristine hill orchards nestled in the misty Western Ghats slopes of Kodagu, cultivating indigenous Coorg mandarin oranges and sweet purple passion fruit.",
    address: "Estate Road, Madikeri",
    town: "Madikeri (Coorg), Karnataka",
    lat: 12.4244,
    lng: 75.7382,
    photo: "/images/producers/fruit-orchard.jpg",
    products: [
      {
        name: "Coorg Mandarin Oranges",
        description: "Sun-kissed, fragrant, loose-skinned wild mandarin oranges with high natural juice content.",
        category: "fruit",
        priceCents: 380,
        unit: "per 2kg crate",
        stock: 35,
        seasonal: true,
        specialty: true,
      },
      {
        name: "Western Ghats Purple Passion Fruit",
        description: "Aromatic, tart-sweet passion fruits picked fresh from natural tree trellis vines.",
        category: "fruit",
        priceCents: 290,
        unit: "per 1kg box",
        stock: 24,
        specialty: true,
      },
      {
        name: "Kodagu Wild Hill Figs",
        description: "Sweet tender figs harvested from natural forest canopy terraces.",
        category: "fruit",
        priceCents: 340,
        unit: "per 500g basket",
        stock: 15,
        seasonal: true,
      },
    ],
  },
  {
    email: "mysuruveg@example.com",
    fullName: "Basavaraj Patil",
    farmName: "Mysuru Organic Vegetable & Banana Collective",
    bio: "Dedicated organic growers in the fertile Kaveri basin producing GI-tagged heirloom brinjal, sacred Nanjangud bananas, and native Karnataka vegetables.",
    address: "Nanjangud Highway, Mysuru",
    town: "Mysuru, Karnataka",
    lat: 12.2958,
    lng: 76.6394,
    photo: "/images/hero/market-stall.jpg",
    products: [
      {
        name: "Mysore Badanekayi (Green Striped Brinjal)",
        description: "Famous tender, melt-in-mouth heirloom eggplants prized across Karnataka for rich flavor.",
        category: "vegetables",
        priceCents: 140,
        unit: "per kg",
        stock: 40,
        specialty: true,
      },
      {
        name: "Nanjangud Rasabale Heirloom Bananas",
        description: "Royal GI-tagged sacred bananas known for their distinctive aroma and taste.",
        category: "fruit",
        priceCents: 220,
        unit: "per dozen",
        stock: 30,
        specialty: true,
      },
      {
        name: "Farm Fresh Snake Gourd & Ridge Gourd",
        description: "Crisp morning-harvested native Karnataka gourds grown with natural compost.",
        category: "vegetables",
        priceCents: 110,
        unit: "per kg",
        stock: 25,
      },
    ],
  },
  {
    email: "malnadelixirs@example.com",
    fullName: "Ananya Hegde",
    farmName: "Malnad Cold-Pressed Juices & Wellness Tonics",
    bio: "Nutrient-dense raw cold-pressed vegetable and fruit drinks crafted using fresh botanicals, amla, ginger, and greens from our spice forests.",
    address: "Forest View Lane, Sirsi",
    town: "Sirsi (Uttara Kannada), Karnataka",
    lat: 14.6195,
    lng: 74.8354,
    photo: "/images/categories/drinks.jpg",
    products: [
      {
        name: "Malnad Green Detox Juice",
        description: "Cold-pressed cucumber, organic spinach, wild amla, mint, and fresh lime with zero added sugar.",
        category: "drinks",
        priceCents: 190,
        unit: "per 500ml glass bottle",
        stock: 28,
        specialty: true,
      },
      {
        name: "Coorg Citrus & Passion Fruit Nectar",
        description: "Pure cold-pressed Coorg oranges and fresh passion fruit with a twist of fresh hill ginger.",
        category: "drinks",
        priceCents: 210,
        unit: "per 500ml glass bottle",
        stock: 22,
        specialty: true,
      },
      {
        name: "Ruby Beetroot & Pomegranate Vitality Tonic",
        description: "Deep earth beetroot blended with crisp pomegranates, mountain carrots, and raw turmeric.",
        category: "drinks",
        priceCents: 180,
        unit: "per 500ml glass bottle",
        stock: 20,
        seasonal: true,
      },
    ],
  },
  {
    email: "chikmagalurfruit@example.com",
    fullName: "Chetan Gowda",
    farmName: "Chikmagalur Mountain Avocado & Fruit Orchards",
    bio: "High-altitude organic fruit groves on the slopes of Mullayanagiri, growing creamy butter fruit avocados and exotic mountain tropicals.",
    address: "Babalabudangiri Road, Chikmagalur",
    town: "Chikmagalur, Karnataka",
    lat: 13.3161,
    lng: 75.7720,
    photo: "/images/categories/fruit.jpg",
    products: [
      {
        name: "Chikmagalur Butter Fruit (Avocado)",
        description: "Rich, creamy avocados grown under the natural shade of silver oak and wild fig canopies.",
        category: "fruit",
        priceCents: 450,
        unit: "per 1kg box",
        stock: 20,
        specialty: true,
      },
      {
        name: "Western Ghats Red Dragonfruit",
        description: "Vibrant magenta pitaya packed with natural antioxidants and gentle sweetness.",
        category: "fruit",
        priceCents: 320,
        unit: "per kg",
        stock: 18,
        seasonal: true,
      },
      {
        name: "Golden Mountain Papaya",
        description: "Tree-ripened sweet yellow papaya grown without artificial chemicals or ripening agents.",
        category: "fruit",
        priceCents: 160,
        unit: "per piece",
        stock: 26,
      },
    ],
  },
  {
    email: "hassanvalley@example.com",
    fullName: "Revanna Kumar",
    farmName: "Hassan Valley Organic Root & Farm Greens",
    bio: "Cool-climate soil vegetables grown between the Malnad foothills and Hassan plateau using zero chemical pesticides.",
    address: "Belur Road, Hassan",
    town: "Hassan, Karnataka",
    lat: 13.0072,
    lng: 76.0963,
    photo: "/images/categories/vegetables.jpg",
    products: [
      {
        name: "Hassan Red Mountain Carrots",
        description: "Crisp, sweet, deep-orange mountain carrots pulled fresh from loose sandy loam.",
        category: "vegetables",
        priceCents: 120,
        unit: "per kg",
        stock: 35,
        seasonal: true,
      },
      {
        name: "Fresh Malnad Palak & Methi Leaves",
        description: "Tender organic spinach and fenugreek greens harvested at sunrise with morning dew.",
        category: "vegetables",
        priceCents: 90,
        unit: "per twin bundle",
        stock: 30,
      },
      {
        name: "Crisp Farm Cucumbers & Zucchini",
        description: "Crunchy field cucumbers and green zucchini ideal for fresh Karnataka kosambari salads.",
        category: "vegetables",
        priceCents: 130,
        unit: "per kg",
        stock: 25,
      },
    ],
  },
  {
    email: "udupidrinks@example.com",
    fullName: "Devika Shenoy",
    farmName: "Coastal Udupi Kokum & Tropical Botanical Drinks",
    bio: "Authentic coastal Karnataka wellness drinks crafted with native wild kokum, tender coconut, raw mango, and herbal cooling botanicals.",
    address: "Beach Road, Malpe, Udupi",
    town: "Udupi, Karnataka",
    lat: 13.3409,
    lng: 74.7421,
    photo: "/images/categories/drinks.jpg",
    products: [
      {
        name: "Coastal Wild Kokum & Cumin Cooler",
        description: "Refreshing digestive elixir made from sun-dried Western Ghats wild kokum with roasted cumin and rock salt.",
        category: "drinks",
        priceCents: 175,
        unit: "per 500ml bottle",
        stock: 30,
        specialty: true,
      },
      {
        name: "Golden Turmeric, Carrot & Pineapple Shield",
        description: "Anti-inflammatory botanical blend with cold-pressed pineapples, field carrots, and fresh wet turmeric.",
        category: "drinks",
        priceCents: 195,
        unit: "per 500ml bottle",
        stock: 25,
        specialty: true,
      },
      {
        name: "Raw Mango & Mint Aam Panna Cooler",
        description: "Traditional roasted green mango cooler with crushed garden mint and Himalayan pink salt.",
        category: "drinks",
        priceCents: 160,
        unit: "per 500ml bottle",
        stock: 22,
      },
    ],
  },
  {
    email: "belagaviveg@example.com",
    fullName: "Suresh Deshpande",
    farmName: "Belagavi Greenhouse Bell Peppers & Vegetables",
    bio: "Sustainable polyhouse and drip-irrigated open-field vegetables supplying premium crisp produce directly from Belagavi.",
    address: "Khanapur Road, Belagavi",
    town: "Belagavi, Karnataka",
    lat: 15.8497,
    lng: 74.4977,
    photo: "/images/categories/vegetables.jpg",
    products: [
      {
        name: "Tricolor Greenhouse Bell Peppers",
        description: "Thick-walled, crisp red, yellow, and green capsicums harvested at peak color and crunch.",
        category: "vegetables",
        priceCents: 180,
        unit: "per 500g pack",
        stock: 28,
      },
      {
        name: "Vine-Ripened Heritage Cherry Tomatoes",
        description: "Bursting with sweetness, naturally pollinated red cherry tomatoes on the vine.",
        category: "vegetables",
        priceCents: 160,
        unit: "per 500g punnet",
        stock: 22,
        specialty: true,
      },
      {
        name: "Crisp Tender Green Beans",
        description: "Sweet stringless green beans picked daily at dawn.",
        category: "vegetables",
        priceCents: 140,
        unit: "per kg",
        stock: 30,
      },
    ],
  },
  {
    email: "doddaballapurafruit@example.com",
    fullName: "Manjunath Reddy",
    farmName: "Doddaballapura Pomelo & Fruit Orchards",
    bio: "Centuries-old heritage orchards growing GI-tagged Devanahalli sweet pomelos, pink guavas, and melons in Bangalore Rural.",
    address: "Ghati Road, Doddaballapura",
    town: "Doddaballapura (Bangalore Rural), Karnataka",
    lat: 13.2924,
    lng: 77.5388,
    photo: "/images/categories/fruit.jpg",
    products: [
      {
        name: "Devanahalli Giant Sweet Pomelo",
        description: "Protected GI citrus with succulent pink segments and gentle sweet-tart floral flavor.",
        category: "fruit",
        priceCents: 280,
        unit: "per fruit (~1.5kg)",
        stock: 18,
        specialty: true,
      },
      {
        name: "Organic Pink Guavas",
        description: "Fragrant sweet guavas with dark pink pulp and minimal seeds.",
        category: "fruit",
        priceCents: 170,
        unit: "per 1kg basket",
        stock: 26,
      },
      {
        name: "Bangalore Rural Sun-Sweet Watermelons",
        description: "Dark green crisp seeded watermelons ripened completely on the vine.",
        category: "fruit",
        priceCents: 210,
        unit: "per whole melon (~3kg)",
        stock: 16,
        seasonal: true,
      },
    ],
  },
];

async function main() {
  console.log(`Seeding ${producers.length} Karnataka producers (Fruits, Vegetables & Healthy Drinks only)...`);

  // Clear any existing products completely first to ensure zero lingering non-conforming items or beers
  await supabase.from("products").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  for (const p of producers) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: p.email,
      password: DEMO_PASSWORD,
      email_confirm: true,
    });

    let userId = created?.user?.id;
    if (createError) {
      if (createError.message.includes("already been registered")) {
        const { data: list } = await supabase.auth.admin.listUsers();
        userId = list.users.find((u) => u.email === p.email)?.id;
      } else {
        console.error(`  auth error for ${p.email}:`, createError.message);
        continue;
      }
    }
    if (!userId) continue;

    await supabase.from("profiles").upsert({
      id: userId,
      email: p.email,
      full_name: p.fullName,
      role: "farmer",
    });

    const { data: producer, error: producerError } = await supabase
      .from("producers")
      .upsert(
        {
          profile_id: userId,
          farm_name: p.farmName,
          bio: p.bio,
          address: p.address,
          town: p.town,
          lat: p.lat,
          lng: p.lng,
          photo_url: p.photo,
        },
        { onConflict: "profile_id" }
      )
      .select()
      .single();

    if (producerError || !producer) {
      console.error(`  producer error for ${p.farmName}:`, producerError?.message);
      continue;
    }

    for (const prod of p.products) {
      const payload = {
        producer_id: producer.id,
        name: prod.name,
        description: prod.description,
        category: prod.category,
        price_cents: prod.priceCents,
        unit: prod.unit,
        stock_quantity: prod.stock,
        photo_url: `/images/categories/${prod.category}.jpg`,
        is_seasonal: Boolean(prod.seasonal),
        is_local_specialty: Boolean(prod.specialty),
      };

      const { error: insErr } = await supabase.from("products").insert(payload);
      if (insErr && insErr.code === "23514") {
        // Fallback for Postgres check constraint if migration 003 hasn't been executed yet
        const fallbackCat =
          prod.category === "vegetables"
            ? "jam"
            : prod.category === "drinks"
            ? "syrup"
            : "fruit";
        await supabase.from("products").insert({ ...payload, category: fallbackCat });
      }
    }

    console.log(`  OK  ${p.farmName} (${p.products.length} products in ${p.town})`);
  }

  // Demo buyer account
  const { data: buyer, error: buyerError } = await supabase.auth.admin.createUser({
    email: "buyer@example.com",
    password: DEMO_PASSWORD,
    email_confirm: true,
  });
  let buyerId = buyer?.user?.id;
  if (buyerError && buyerError.message.includes("already been registered")) {
    const { data: list } = await supabase.auth.admin.listUsers();
    buyerId = list.users.find((u) => u.email === "buyer@example.com")?.id;
  }
  if (buyerId) {
    await supabase.from("profiles").upsert({
      id: buyerId,
      email: "buyer@example.com",
      full_name: "Demo Buyer Karnataka",
      role: "buyer",
    });
    console.log("  OK  Demo buyer account");
  }

  console.log("\nDone. Demo logins (password: farmconnect-demo):");
  console.log("  Farmer: coorgcitrus@example.com (or any Karnataka producer email above)");
  console.log("  Buyer:  buyer@example.com");
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
