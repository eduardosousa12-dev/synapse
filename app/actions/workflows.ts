"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { workflowSchema } from "@/lib/validators"

async function requireSession() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")
    return session.user.id
}

export async function createWorkflow(data: {
    name: string
    description?: string
    agentId?: string
    steps: { order: number; title: string; prompt: string }[]
}) {
    const userId = await requireSession()

    const parsed = workflowSchema.safeParse(data)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    const { agentId, ...rest } = parsed.data

    const workflow = await prisma.workflow.create({
        data: {
            ...rest,
            agentId: agentId || null,
            userId,
        },
    })

    revalidatePath("/dashboard/workflows")
    redirect(`/dashboard/workflows/${workflow.id}/run`)
}

export async function updateWorkflow(
    id: string,
    data: {
        name: string
        description?: string
        agentId?: string
        steps: { order: number; title: string; prompt: string }[]
    }
) {
    const userId = await requireSession()

    const workflow = await prisma.workflow.findUnique({ where: { id } })
    if (!workflow || workflow.userId !== userId) redirect("/dashboard/workflows")

    const parsed = workflowSchema.safeParse(data)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    const { agentId, ...rest } = parsed.data

    await prisma.workflow.update({
        where: { id },
        data: {
            ...rest,
            agentId: agentId || null,
        },
    })

    revalidatePath("/dashboard/workflows")
    revalidatePath(`/dashboard/workflows/${id}`)
    redirect(`/dashboard/workflows/${id}/edit`)
}

export async function deleteWorkflow(id: string) {
    const userId = await requireSession()

    const workflow = await prisma.workflow.findUnique({ where: { id } })
    if (!workflow || workflow.userId !== userId) redirect("/dashboard/workflows")

    await prisma.workflow.delete({ where: { id } })

    revalidatePath("/dashboard/workflows")
    redirect("/dashboard/workflows")
}

export async function duplicateWorkflow(id: string) {
    const userId = await requireSession()

    const workflow = await prisma.workflow.findUnique({ where: { id } })
    if (!workflow || workflow.userId !== userId) redirect("/dashboard/workflows")

    const copy = await prisma.workflow.create({
        data: {
            name: `${workflow.name} (cópia)`,
            description: workflow.description,
            steps: workflow.steps as object,
            agentId: workflow.agentId,
            userId,
        },
    })

    revalidatePath("/dashboard/workflows")
    redirect(`/dashboard/workflows/${copy.id}/run`)
}