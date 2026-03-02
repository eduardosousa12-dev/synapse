import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import { AgentForm } from "@/components/agents/agent-form"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export default async function NewAgentPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [products, personalidades, publicos] = await Promise.all([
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

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <Link
                    href="/dashboard/agents"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Voltar para agentes
                </Link>
                <h2 className="text-xl font-bold tracking-tight">Novo agente</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Configure uma nova personalidade de IA
                </p>
            </div>

            <AgentForm products={products} personalidades={personalidades} publicos={publicos} />
        </div>
    )
}
