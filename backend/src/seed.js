import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import connectDB from "./config/database.js";
import Event from "./models/event-model.js";
import User from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

const seedData = async () => {
  try {
    await connectDB();

    // İdempotent: Önce tüm etkinlikleri ve kullanıcıları siler
    await Event.deleteMany({});
    await User.deleteMany({});
    console.log("Mevcut etkinlikler ve kullanıcılar temizlendi.");

    // Seed kullanıcısı oluştur (rastgele parola, hash olarak saklanır)
    const rawPassword = crypto.randomBytes(16).toString("hex");
    const passwordHash = await bcrypt.hash(rawPassword, 10);
    const seedUser = await User.create({
      name: "Kampüs Admin",
      email: "seed@kampus.edu.tr",
      passwordHash
    });
    console.log(`Seed kullanıcısı oluşturuldu: ${seedUser.email}`);

    // Tüm başlangıç etkinliklerine seed kullanıcısının _id'sini owner olarak ekle
    const eventsWithOwner = seedEvents.map((event) => ({
      ...event,
      owner: seedUser._id
    }));

    const createdEvents = await Event.insertMany(eventsWithOwner);
    console.log(`${createdEvents.length} etkinlik başarıyla eklendi.`);

    process.exit(0);
  } catch (error) {
    console.error(`Seed işlemi hatası: ${error.message}`);
    process.exit(1);
  }
};

seedData();
