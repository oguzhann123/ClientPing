import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const clientInclude = {
  appointments: {
    select: {
      startsAt: true,
      status: true,
    },
    orderBy: { startsAt: "asc" },
  },
} satisfies Prisma.ClientInclude;

export type BusinessClient = Prisma.ClientGetPayload<{
  include: typeof clientInclude;
}>;

export async function getBusinessClients({
  businessId,
  query,
}: {
  businessId: string;
  query?: string;
}): Promise<BusinessClient[]> {
  const search = query?.trim();

  return prisma.client.findMany({
    where: {
      businessId,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { phone: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: clientInclude,
    orderBy: { updatedAt: "desc" },
  });
}
