
import mongoose from "mongoose";

import { connectDB } from "../src/lib/mongodb";
import TeamMember from "../src/models/TeamMember";

const squad = [
  {
    name: "NIYANK ZAVERI",
    role: "VP & WEST HEAD",
    image: "/images/teams/NIYANK-ZAVERI.jpg",
    linkedinUrl: "",
  },
  {
    name: "CHITRA SRINIVASAN",
    role: "VP & SOUTH HEAD",
    image: "/images/teams/CHITRA-SRINIVASAN.jpg",
    linkedinUrl: "",
  },
  {
    name: "SURESH SINGH",
    role: "VP - OPERATIONS",
    image: "/images/teams/SURESH-SINGH.jpg",
    linkedinUrl: "",
  },
  {
    name: "KRISHNAKANT SHETTY",
    role: "AVP - FINANCE",
    image: "/images/teams/KRISHNAKANT-SHETTY.jpg",
    linkedinUrl: "",
  },
  {
    name: "HARPREET SINGH",
    role: "VP - BUSINESS",
    image: "/images/teams/HARPREET-SINGH.jpg",
    linkedinUrl: "",
  },
  {
    name: "DHIRAJ SUMAN",
    role: "AVP - OPERATIONS",
    image: "/images/teams/DHIRAJ-SUMAN.jpg",
    linkedinUrl: "",
  },
  {
    name: "TABREZ BANGI",
    role: "SENIOR OPERATIONS DIRECTOR",
    image: "/images/teams/TABREZ-BANGI.jpg",
    linkedinUrl: "",
  },
  {
    name: "SANCHIT ARORA",
    role: "SENIOR BUSINESS DIRECTOR",
    image: "/images/teams/SANCHIT-ARORA.jpg",
    linkedinUrl: "",
  },
  {
    name: "SURAJ PAGDHARE",
    role: "CREATIVE DIRECTOR",
    image: "/images/teams/SURAJ-PAGDHARE.jpg",
    linkedinUrl: "",
  },
  {
    name: "YUNUS SHAIKH",
    role: "ART DIRECTOR",
    image: "/images/teams/YUNUS-SHAIKH.jpg",
    linkedinUrl: "",
  },
  {
    name: "SELVARAJ MUDALIYAR",
    role: "BUSINESS DIRECTOR",
    image: "/images/teams/SELVARAJ-MUDALIYAR.jpg",
    linkedinUrl: "",
  },
  {
    name: "SAMEER MALL",
    role: "BUSINESS DIRECTOR",
    image: "/images/teams/SAMEER-MALL.jpg",
    linkedinUrl: "",
  },
  {
    name: "ABHIRUP DAS",
    role: "ASSOCIATE BUSINESS DIRECTOR",
    image: "/images/teams/ABHIRUP-DAS.jpg",
    linkedinUrl: "",
  },
  {
    name: "ATUL KUMAR SINGH",
    role: "SENIOR BUSINESS MANAGER",
    image: "/images/teams/ATUL-KUMAR-SINGH.jpg",
    linkedinUrl: "",
  },
  {
    name: "DAVID CARLSON BURNS K",
    role: "SENIOR BUSINESS MANAGER",
    image: "/images/teams/DAVID-CARLSON-BURNS-K.jpg",
    linkedinUrl: "",
  },
  {
    name: "MAZAHARODDIN SHAIK",
    role: "SENIOR OPERATIONS MANAGER",
    image: "/images/teams/MAZAHARODDIN-SHAIK.jpg",
    linkedinUrl: "",
  },
  {
    name: "JAGADISH K",
    role: "SENIOR OPERATIONS MANAGER",
    image: "/images/teams/JAGADISH-K-YADAV.jpg",
    linkedinUrl: "",
  },
  {
    name: "MANOJ KUMAR",
    role: "SENIOR OPERATIONS MANAGER",
    image: "/images/teams/MANOJ-KUMAR.jpg",
    linkedinUrl: "",
  },
  {
    name: "MIHIR PARAB",
    role: "MANAGER - FINANCE",
    image: "/images/teams/MIHIR-PARAB.jpg",
    linkedinUrl: "",
  },
  {
    name: "RAJIB SARKAR",
    role: "OPERATIONS MANAGER",
    image: "/images/teams/RAJIB-SARKAR.jpg",
    linkedinUrl: "",
  },
  {
    name: "MYTHILI KUMBLE",
    role: "ASSISTANT BUSINESS MANAGER",
    image: "/images/teams/MYTHILI-KUMBLE.jpg",
    linkedinUrl: "",
  },
  {
    name: "GURMEET SINGH",
    role: "ASSISTANT BUSINESS MANAGER",
    image: "/images/teams/GURMEET-SINGH.jpg",
    linkedinUrl: "",
  },
  {
    name: "SHRUTI SHARMA",
    role: "ASSISTANT BUSINESS MANAGER",
    image: "/images/teams/SHRUTI-SHARMA.jpg",
    linkedinUrl: "",
  },
  {
    name: "AARTI PATHARE",
    role: "VISUALIZER",
    image: "/images/teams/AARTI-PATHARE.jpg",
    linkedinUrl: "",
  },
  {
    name: "ANSHUMAN DAS",
    role: "SENIOR OPERATIONS EXECUTIVE",
    image: "/images/teams/ANSHUMAN-DAS.jpg",
    linkedinUrl: "",
  },
  {
    name: "MANOHARA MV",
    role: "SENIOR OPERATIONS EXECUTIVE",
    image: "/images/teams/MANOHARA-MV.jpg",
    linkedinUrl: "",
  },
  {
    name: "SNEHA PAWAR",
    role: "FINANCE ASSISTANT",
    image: "/images/teams/SNEHA-PAWAR.jpg",
    linkedinUrl: "",
  },
];

async function seedChangemakers() {
  let connected = false;

  try {
    console.log("Connecting to MongoDB...");

    await connectDB();
    connected = true;

    console.log("MongoDB connected successfully.");
    console.log(`Starting migration for ${squad.length} Changemakers...`);

    let inserted = 0;
    let updated = 0;

    for (const [index, member] of squad.entries()) {
      const result = await TeamMember.updateOne(
        { name: member.name },
        {
          $set: {
            name: member.name,
            role: member.role,
            image: member.image,
            linkedinUrl: member.linkedinUrl,
            displayOrder: index + 1,
            isActive: true,
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
        console.log(`INSERTED: ${member.name}`);
      } else if (result.modifiedCount > 0) {
        updated++;
        console.log(`UPDATED: ${member.name}`);
      } else {
        console.log(`UNCHANGED: ${member.name}`);
      }
    }

    console.log("--------------------------------");
    console.log("CHANGEMAKERS SEED COMPLETED");
    console.log("--------------------------------");
    console.log(`Total records: ${squad.length}`);
    console.log(`Inserted: ${inserted}`);
    console.log(`Updated: ${updated}`);
    console.log(`Unchanged: ${squad.length - inserted - updated}`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Changemakers seed failed:", error);
    process.exitCode = 1;
  } finally {
    if (connected) {
      await mongoose.disconnect();
      console.log("MongoDB disconnected.");
    }
  }
}

seedChangemakers();
