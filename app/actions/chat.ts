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

export async function deleteConversation(id: string) {
    const userId = await requireSession()

    const conversation = await prisma.conversation.findUnique({ where: { id } })
    if (!conversation || conversation.userId !== userId) return

    await prisma.conversation.delete({ where: { id } })

    revalidatePath("/dashboard/chat")
    redirect("/dashboard/chat")
}
