import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { AgentForm } from "@/components/agents/agent-form"
import { DeleteAgentButton } from "@/components/agents/delete-agent-button"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function EditAgentPage({ params }: PageProps) {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [agent, products, personalidades, publicos] = await Promise.all([
        prisma.agent.findUnique({
            where: { id },
            include: { products: { select: { productId: true } } },
        }),
        prisma.product.findMany({
            where: { userId: session.user.id, isActive: true },
            orderBy: { name: "asc" },
            select: { id: true, name: true, description: true },
        }),
        prisma.personalidadeDna.findMany({
            where: { userId: session.user.id },
            orderBy: { name: "asc" },
            select: { id: true, name: true },
        }),
        prisma.publicoDna.findMany({
            where: { userId: session.user.id },
            orderBy: { name: "asc" },
            select: { id: true, name: true },
        }),
    ])

    if (!agent || agent.userId !== session.user.id) notFound()

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <Link
                    href={`/dashboard/agents/${agent.id}`}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Voltar ao workspace
                </Link>
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold tracking-tight">{agent.name}</h2>
                    <Badge variant={agent.isActive ? "default" : "secondary"}>
                        {agent.isActive ? "Ativo" : "Inativo"}
                    </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Edite as configurações do agente
                </p>
            </div>

            <AgentForm agent={agent} products={products} personalidades={personalidades} publicos={publicos} />

            {/* Danger zone */}
            <div className="border border-destructive/30 rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-destructive">Zona de perigo</h3>
                <p className="text-xs text-muted-foreground">
                    Excluir este agente apagará permanentemente todas as conversas associadas.
                </p>
                <DeleteAgentButton id={agent.id} name={agent.name} />
            </div>
        </div>
    )
}
