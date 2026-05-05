import { PrismaClient } from "@prisma/client";
// Asegúrate de importar dotenv si trabajas en entornos donde las variables no se inyectan automáticamente
import "dotenv/config";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Esto ayuda a depurar si la URL está llegando vacía
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;