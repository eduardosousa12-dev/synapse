"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

async function requireSession() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")
    return session.user.id
}

export async function createConversation(agentId: string) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({ where: { id: agentId } })
    if (!agent || agent.userId !== userId) redirect("/dashboard/chat")

    const conversation = await prisma.conversation.create({
        data: { userId, agentId },
    })

    revalidatePath("/dashboard/chat")
    redirect(`/dashboard/chat/${conversation.id}`)
}

export async function getOrCreateConversation(agentId: string) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({ where: { id: agentId } })
    if (!agent || agent.userId !== userId) return null

    // Try to find existing conversation for this agent
    const existing = await prisma.conversation.findFirst({
        where: { userId, agentId },
        orderBy: { updatedAt: "desc" },
        include: {
            messages: {
                orderBy: { createdAt: "asc" },
                take: 50,
            },
        },
    })

    if (existing) {
        return {
            conversationId: existing.id,
            messages: existing.messages.map((m) => ({
                id: m.id,
                role: m.role as "USER" | "ASSISTANT",
                content: m.content,
            })),
        }
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
        data: { userId, agentId },
    })

    return {
        conversationId: conversation.id,
        messages: [],
    }
}

export async function deleteConversation(id: string) {
    const userId = await requireSession()

    const conversation = await prisma.conversation.findUnique({ where: { id } })
    if (!conversation || conversation.userId !== userId) return

    await prisma.conversation.delete({ where: { id } })

    revalidatePath("/dashboard/chat")
    redirect("/dashboard/chat")
}
