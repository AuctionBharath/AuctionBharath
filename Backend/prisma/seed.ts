import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
  "BANK_SEIZED_PROPERTIES",
  "RESIDENTIAL_PROPERTIES",
  "COMMERCIAL_PROPERTIES",
  "VEHICLES",
  "INSURANCE_TOTAL_LOSS_VEHICLES",
  "GOLD_AUCTIONS",
  "SCRAP_AUCTIONS",
  "MACHINERY_AUCTIONS",
  "GOVERNMENT_E_AUCTIONS",
  "NBFC_AUCTIONS",
  "SARFAESI_AUCTIONS",
] as const;

async function main() {
  const adminHash = await bcrypt.hash("Admin@123", 12);
  const userHash = await bcrypt.hash("User@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@auctionbharat.com" },
    update: {},
    create: {
      email: "admin@auctionbharat.com",
      passwordHash: adminHash,
      name: "Admin User",
      role: "ADMIN",
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: "seller@example.com" },
    update: {},
    create: {
      email: "seller@example.com",
      passwordHash: userHash,
      name: "Ramesh Kumar",
      phone: "+919876543210",
      role: "SELLER",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      passwordHash: userHash,
      name: "Priya Sharma",
      phone: "+919876543211",
      role: "USER",
    },
  });

  // 20 realistic listings across Andhra Pradesh (AP) and Telangana
  const listings: Array<{
    title: string;
    category: string;
    state: string;
    city: string;
    bankName?: string;
    source?: string;
    auctionType?: string;
  }> = [
    { title: "3 BHK Flat in Gachibowli Hyderabad", category: "RESIDENTIAL_PROPERTIES", state: "Telangana", city: "Hyderabad", bankName: "SBI", source: "SARFAESI", auctionType: "e-Auction" },
    { title: "Commercial Plot at Madhapur Hyderabad", category: "COMMERCIAL_PROPERTIES", state: "Telangana", city: "Hyderabad", bankName: "HDFC Bank", source: "NBFC_AUCTIONS" },
    { title: "Bank Seized Villa in Jubilee Hills Hyderabad", category: "BANK_SEIZED_PROPERTIES", state: "Telangana", city: "Hyderabad", bankName: "ICICI Bank" },
    { title: "Maruti Swift Dzire 2021 - Total Loss", category: "INSURANCE_TOTAL_LOSS_VEHICLES", state: "Telangana", city: "Secunderabad" },
    { title: "Residential Plot at Kukatpally Hyderabad", category: "RESIDENTIAL_PROPERTIES", state: "Telangana", city: "Hyderabad", source: "SARFAESI_AUCTIONS" },
    { title: "Gold Coins 24K 50g - Hyderabad Branch", category: "GOLD_AUCTIONS", state: "Telangana", city: "Hyderabad", bankName: "PNB" },
    { title: "Warehouse at Uppal Hyderabad", category: "COMMERCIAL_PROPERTIES", state: "Telangana", city: "Hyderabad" },
    { title: "2 BHK in Warangal Hanumakonda", category: "RESIDENTIAL_PROPERTIES", state: "Telangana", city: "Warangal", bankName: "Bank of Baroda" },
    { title: "Tata Ace Mini Truck - Warangal", category: "VEHICLES", state: "Telangana", city: "Warangal" },
    { title: "Industrial Land at Patancheru", category: "COMMERCIAL_PROPERTIES", state: "Telangana", city: "Sangareddy" },
    { title: "3 BHK Apartment in Vijayawada Benz Circle", category: "RESIDENTIAL_PROPERTIES", state: "Andhra Pradesh", city: "Vijayawada", bankName: "Canara Bank" },
    { title: "Bank Seized Shop in Guntur Main Road", category: "BANK_SEIZED_PROPERTIES", state: "Andhra Pradesh", city: "Guntur", bankName: "Union Bank" },
    { title: "Residential Plot at Visakhapatnam MVP Colony", category: "RESIDENTIAL_PROPERTIES", state: "Andhra Pradesh", city: "Visakhapatnam", source: "SARFAESI" },
    { title: "Government e-Auction Surplus Vehicle", category: "GOVERNMENT_E_AUCTIONS", state: "Andhra Pradesh", city: "Vijayawada" },
    { title: "Commercial Building in Guntur", category: "COMMERCIAL_PROPERTIES", state: "Andhra Pradesh", city: "Guntur", bankName: "Andhra Bank" },
    { title: "CNC Machine - Industrial Auction Nellore", category: "MACHINERY_AUCTIONS", state: "Andhra Pradesh", city: "Nellore" },
    { title: "2 BHK Flat in Tirupati", category: "RESIDENTIAL_PROPERTIES", state: "Andhra Pradesh", city: "Tirupati", bankName: "Indian Bank" },
    { title: "Scrap Metal Lot - Visakhapatnam Port", category: "SCRAP_AUCTIONS", state: "Andhra Pradesh", city: "Visakhapatnam" },
    { title: "Hyundai Creta 2020 - Insurance Write-off", category: "INSURANCE_TOTAL_LOSS_VEHICLES", state: "Andhra Pradesh", city: "Vijayawada" },
    { title: "Agricultural Land at Kurnool", category: "BANK_SEIZED_PROPERTIES", state: "Andhra Pradesh", city: "Kurnool", bankName: "SBI" },
  ];

  for (let i = 0; i < listings.length; i++) {
    const item = listings[i];
    const slug =
      item.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") + `-${i + 1}`;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7 + (i % 14));

    await prisma.listing.upsert({
      where: { slug },
      update: {},
      create: {
        title: item.title,
        slug,
        description: `Premium listing: ${item.title}. Location: ${item.city}, ${item.state}. Contact for site visit and documentation. All auctions subject to terms and conditions.`,
        category: item.category,
        status: "ACTIVE",
        basePrice: (i + 1) * 400000 + Math.floor(Math.random() * 800000),
        bidIncrement: 10000,
        startDate,
        endDate,
        state: item.state,
        city: item.city,
        pincode: String(500000 + i * 100),
        address: `Sample address ${i + 1}, ${item.city}, ${item.state}`,
        isFeatured: i < 5,
        userId: seller.id,
        source: item.source ?? "MANUAL",
        bankName: item.bankName ?? undefined,
        auctionType: item.auctionType ?? undefined,
        isVerified: i % 3 === 0,
      },
    });
  }

  console.log("Seed completed:", { admin: admin.email, seller: seller.email, user: user.email, listings: listings.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
