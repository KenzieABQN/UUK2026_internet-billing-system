import "dotenv/config";
import * as bcrypt from 'bcrypt'
import { PrismaClient, Role } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const directUrl = process.env.DIRECT_URL;
if (!directUrl) throw new Error("DIRECT_URL is missing in .env");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: directUrl }),
});

async function main() {
  const hashedPassword = await bcrypt.hash("kenziekenzie", 10)

  const admin = await prisma.user.upsert({
    where: {email: 'kenzieabqary@gmail.com'},
    update: {},
    create: {
        name: `Kenzie`,
        email: 'kenzieabqary@gmail.com',
        password: hashedPassword,
        role: Role.ADMIN
    }
  });

  console.log(`Admin seeded: `, admin.email)
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());