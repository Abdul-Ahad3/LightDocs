import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [ahmad, sarah, bilal] = await Promise.all([
    prisma.user.upsert({
      where: { email: "ahmad@ajaia.dev" },
      update: {},
      create: { name: "Ahmad", email: "ahmad@ajaia.dev" },
    }),
    prisma.user.upsert({
      where: { email: "sarah@ajaia.dev" },
      update: {},
      create: { name: "Sarah", email: "sarah@ajaia.dev" },
    }),
    prisma.user.upsert({
      where: { email: "bilal@ajaia.dev" },
      update: {},
      create: { name: "Bilal", email: "bilal@ajaia.dev" },
    }),
  ]);

  const proposal = await prisma.document.upsert({
    where: { id: "seed-doc-proposal" },
    update: {},
    create: {
      id: "seed-doc-proposal",
      title: "Project Proposal",
      ownerId: ahmad.id,
      content: {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Project Proposal" }],
          },
          {
            type: "paragraph",
            content: [{ type: "text", text: "Seeded so reviewers have something to open immediately." }],
          },
        ],
      },
    },
  });

  await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: proposal.id, userId: sarah.id } },
    update: {},
    create: { documentId: proposal.id, userId: sarah.id },
  });

  console.log({ ahmad, sarah, bilal, proposal });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });