"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
];
async function main() {
    const adminHash = await bcryptjs_1.default.hash("Admin@123", 12);
    const userHash = await bcryptjs_1.default.hash("User@123", 12);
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
    const titles = [
        "3 BHK Apartment in Mumbai Andheri West",
        "Bank Seized Commercial Plot in Bangalore",
        "Maruti Swift Dzire 2020 - Insurance Total Loss",
        "Gold Coins Auction - 24K 10g",
        "Industrial Machinery - CNC Machines",
        "Government e-Auction - Surplus Vehicles",
        "Residential Villa in Pune Koregaon Park",
        "SARFAESI - Residential Property Chennai",
    ];
    const states = ["Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Uttar Pradesh"];
    const cities = ["Mumbai", "Bangalore", "Chennai", "New Delhi", "Pune", "Hyderabad"];
    for (let i = 0; i < titles.length; i++) {
        const title = titles[i];
        const slug = title
            .toLowerCase()
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-") + `-${i + 1}`;
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 7 + Math.floor(Math.random() * 14));
        await prisma.listing.upsert({
            where: { slug },
            update: {},
            create: {
                title,
                slug,
                description: `Premium listing: ${title}. Contact for site visit and documentation. All auctions subject to terms and conditions.`,
                category: CATEGORIES[i % CATEGORIES.length],
                status: "ACTIVE",
                basePrice: (i + 1) * 500000 + Math.random() * 1000000,
                bidIncrement: 10000,
                startDate,
                endDate,
                state: states[i % states.length],
                city: cities[i % cities.length],
                pincode: String(400000 + i * 1000),
                address: `Sample address ${i + 1}, ${cities[i % cities.length]}`,
                isFeatured: i < 3,
                userId: seller.id,
            },
        });
    }
    console.log("Seed completed:", { admin: admin.email, seller: seller.email, user: user.email });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
