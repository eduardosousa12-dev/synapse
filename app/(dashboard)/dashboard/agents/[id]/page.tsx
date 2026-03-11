import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { AgentWorkspace } from "@/components/agents/agent-workspace"
import { getOrCreateConversation } from "@/app/actions/chat"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function AgentWorkspacePage({ params }: PageProps) {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [agent, personalidades, publicos] = await Promise.all([
        prisma.agent.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                description: true,
                model: true,
                personalidadeId: true,
                publicoId: true,
                userId: true,
            },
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

    // Get or create a conversation for this agent
    const conversation = await getOrCreateConversation(agent.id)
    if (!conversation) notFound()

    return (
        <AgentWorkspace
            agent={agent}
            personalidades={personalidades}
            publicos={publicos}
            conversationId={conversation.conversationId}
            initialMessages={conversation.messages}
        />
    )
}
