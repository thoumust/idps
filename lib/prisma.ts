import { PrismaClient } from '@prisma/client'

declare global {
  // allow global prisma during dev to prevent creating too many clients
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

// Ensure a sensible default for local development so the server and scripts
// use the same SQLite file under `prisma/dev.db` when DATABASE_URL isn't set.
if (!process.env.DATABASE_URL && process.env.NODE_ENV !== 'production') {
  process.env.DATABASE_URL = 'file:./prisma/dev.db'
}

const prisma = global.prisma || new PrismaClient()
if (process.env.NODE_ENV === 'development') global.prisma = prisma

export default prisma
