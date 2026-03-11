import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import { WorkflowForm } from "@/components/workflows/workflow-form"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export default async function NewWorkflowPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const agents = await prisma.agent.findMany({
        where: { userId: session.user.id, isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
    })

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <Link
                    href="/dashboard/workflows"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Voltar para fluxos
                </Link>
                <h2 className="text-xl font-bold tracking-tight">Novo Fluxo</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Crie um template de prompts com múltiplos passos
                </p>
            </div>

            <WorkflowForm agents={agents} />
        </div>
    )
}
