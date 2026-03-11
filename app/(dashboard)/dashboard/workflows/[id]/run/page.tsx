import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { WorkflowRunner } from "@/components/workflows/workflow-runner"
import { getOrCreateConversation } from "@/app/actions/chat"
import type { WorkflowStep } from "@/lib/validators"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function RunWorkflowPage({ params }: PageProps) {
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

    // If the workflow has a default agent, get/create a conversation
    const agentId = workflow.agentId || agents[0]?.id
    let conversationId = ""

    if (agentId) {
        const conversation = await getOrCreateConversation(agentId)
        if (conversation) {
            conversationId = conversation.conversationId
        }
    }

    return (
        <WorkflowRunner
            workflow={{
                ...workflow,
                steps: workflow.steps as WorkflowStep[],
            }}
            agents={agents}
            conversationId={conversationId}
        />
    )
}
