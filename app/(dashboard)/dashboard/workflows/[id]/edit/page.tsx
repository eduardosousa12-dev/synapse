import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { WorkflowForm } from "@/components/workflows/workflow-form"
import { DeleteWorkflowButton } from "@/components/workflows/delete-workflow-button"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import type { WorkflowStep } from "@/lib/validators"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function EditWorkflowPage({ params }: PageProps) {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [workflow, agents] = await Promise.all([
        prisma.workflow.findUnique({ where: { id } }),
        prisma.agent.findMany({
            where: { userId: session.user.id, isActive: true },
            orderBy: { name: "asc" },
            select: { id: true, name: true },
        }),
    ])

    if (!workflow || workflow.userId !== session.user.id) notFound()

    const workflowData = {
        ...workflow,
        steps: workflow.steps as WorkflowStep[],
    }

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
                <h2 className="text-xl font-bold tracking-tight">{workflow.name}</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Edite as configurações do fluxo
                </p>
            </div>

            <WorkflowForm workflow={workflowData} agents={agents} />

            <div className="border border-destructive/30 rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-destructive">Zona de perigo</h3>
                <p className="text-xs text-muted-foreground">
                    Excluir este fluxo é permanente e não pode ser desfeito.
                </p>
                <DeleteWorkflowButton id={workflow.id} name={workflow.name} />
            </div>
        </div>
    )
}
