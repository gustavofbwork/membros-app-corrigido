import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_SENHA;
  const nome = process.env.ADMIN_NOME || "Administrador";

  if (!email || !senha) {
    console.error(
      "Defina ADMIN_EMAIL e ADMIN_SENHA no ambiente antes de rodar o seed. Exemplo:\n" +
        "  ADMIN_EMAIL=admin@exemplo.com ADMIN_SENHA=senhaforte123 npm run prisma:seed"
    );
    process.exit(1);
  }

  const senhaHash = await bcrypt.hash(senha, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN" },
    create: {
      nome,
      email,
      senhaHash,
      role: "ADMIN",
      maiorDeIdade: true,
    },
  });

  console.log(`Admin pronto: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
