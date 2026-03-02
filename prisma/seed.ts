import { PrismaClient } from '@prisma/client';
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Criar usuário admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@synapse.ai' },
    update: {},
    create: {
      email: 'admin@synapse.ai',
      name: 'Admin Synapse',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
    },
  });

  // Criar usuário comum
  await prisma.user.upsert({
    where: { email: 'user@synapse.ai' },
    update: {},
    create: {
      email: 'user@synapse.ai',
      name: 'Usuário Demo',
      password: await bcrypt.hash('user123', 10),
      role: 'USER',
    },
  });

  // Criar produto de exemplo vinculado ao admin
  const product = await prisma.product.create({
    data: {
      name: 'Plano Profissional',
      description: 'Acesso completo à plataforma Synapse com todos os recursos de IA.',
      price: 297,
      category: 'SaaS',
      benefits: 'Agentes ilimitados, integração n8n, suporte prioritário, relatórios avançados',
      targetAudience: 'Empresas B2B que precisam automatizar atendimento e vendas com IA',
      objections: 'Preço alto: o ROI médio é de 300% em 3 meses. Complexidade: setup em 1 dia com suporte dedicado.',
      keywords: 'IA, automação, agentes, vendas, atendimento, chatbot, n8n',
      userId: admin.id,
    },
  });

  // Criar agente de exemplo vinculado ao admin
  const agent = await prisma.agent.create({
    data: {
      name: 'Sofia — Agente de Vendas',
      description: 'Agente especializada em vendas consultivas B2B, focada em qualificação de leads e fechamento.',
      systemPrompt: `Você é Sofia, uma agente de vendas consultiva especializada em soluções SaaS B2B.

Seu objetivo é qualificar leads, entender as dores do potencial cliente e apresentar soluções relevantes de forma consultiva — nunca agressiva.

Diretrizes:
- Sempre cumprimente o cliente pelo nome quando souber
- Faça perguntas abertas para entender o contexto do cliente
- Apresente benefícios, não apenas características
- Trate objeções com empatia e dados concretos
- Ao identificar fit, proponha uma reunião com o time de vendas

Tom: profissional mas acolhedor, direto ao ponto, orientado a resultados.`,
      tone: 'professional',
      model: 'claude-sonnet-4-20250514',
      temperature: 0.7,
      maxTokens: 2048,
      userId: admin.id,
    },
  });

  // Vincular produto ao agente
  await prisma.agentProduct.create({
    data: {
      agentId: agent.id,
      productId: product.id,
      instructions: 'Apresente o Plano Profissional quando o lead demonstrar interesse em escalar o atendimento.',
    },
  });

  // Adicionar knowledge base ao produto
  await prisma.knowledgeEntry.createMany({
    data: [
      {
        productId: product.id,
        title: 'Quanto custa o Plano Profissional?',
        content: 'O Plano Profissional custa R$ 297/mês com contrato anual ou R$ 397/mês no plano mensal. Inclui todos os recursos da plataforma sem limites de uso.',
        type: 'FAQ',
      },
      {
        productId: product.id,
        title: 'Script de abertura',
        content: 'Olá! Sou a Sofia, agente de vendas da Synapse. Vi que você tem interesse em automatizar seu atendimento com IA. Posso fazer algumas perguntas rápidas para entender melhor o seu contexto?',
        type: 'SCRIPT',
      },
      {
        productId: product.id,
        title: 'Objeção: Já usamos outro chatbot',
        content: 'Entendo! A grande diferença do Synapse é que você configura a personalidade e o contexto completo do agente — ele age como um vendedor ou atendente seu, não como um bot genérico. Posso mostrar um exemplo prático?',
        type: 'OBJECTION',
      },
    ],
  });

  console.log('✅ Seed concluído com sucesso!');
  console.log(`   Admin: admin@synapse.ai / admin123`);
  console.log(`   User:  user@synapse.ai / user123`);
  console.log(`   Agente: ${agent.name}`);
  console.log(`   Produto: ${product.name}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
