"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { agentSchema } from "@/lib/validators"

async function requireSession() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")
    return session.user.id
}

export async function createAgent(formData: FormData) {
    const userId = await requireSession()

    const rawPersonalidadeId = formData.get("personalidadeId") as string
    const rawPublicoId = formData.get("publicoId") as string

    const raw = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        avatar: formData.get("avatar") as string,
        systemPrompt: formData.get("systemPrompt") as string,
        tone: formData.get("tone") as string,
        model: formData.get("model") as string,
        temperature: parseFloat(formData.get("temperature") as string),
        maxTokens: parseInt(formData.get("maxTokens") as string),
        productIds: formData.getAll("productIds") as string[],
        personalidadeId: rawPersonalidadeId || undefined,
        publicoId: rawPublicoId || undefined,
    }

    const parsed = agentSchema.safeParse(raw)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    const { productIds, personalidadeId, publicoId, ...data } = parsed.data

    const agent = await prisma.agent.create({
        data: {
            ...data,
            userId,
            personalidadeId: personalidadeId || null,
            publicoId: publicoId || null,
            products: productIds?.length
                ? { create: productIds.map((productId) => ({ productId })) }
                : undefined,
        },
    })

    revalidatePath("/dashboard/agents")
    redirect(`/dashboard/agents/${agent.id}`)
}

export async function updateAgent(id: string, formData: FormData) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({ where: { id } })
    if (!agent || agent.userId !== userId) redirect("/dashboard/agents")

    const rawPersonalidadeId = formData.get("personalidadeId") as string
    const rawPublicoId = formData.get("publicoId") as string

    const raw = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        avatar: formData.get("avatar") as string,
        systemPrompt: formData.get("systemPrompt") as string,
        tone: formData.get("tone") as string,
        model: formData.get("model") as string,
        temperature: parseFloat(formData.get("temperature") as string),
        maxTokens: parseInt(formData.get("maxTokens") as string),
        productIds: formData.getAll("productIds") as string[],
        personalidadeId: rawPersonalidadeId || undefined,
        publicoId: rawPublicoId || undefined,
    }

    const parsed = agentSchema.safeParse(raw)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    const { productIds, personalidadeId, publicoId, ...data } = parsed.data

    await prisma.$transaction([
        prisma.agentProduct.deleteMany({ where: { agentId: id } }),
        prisma.agent.update({
            where: { id },
            data: {
                ...data,
                personalidadeId: personalidadeId || null,
                publicoId: publicoId || null,
                products: productIds?.length
                    ? { create: productIds.map((productId) => ({ productId })) }
                    : undefined,
            },
        }),
    ])

    revalidatePath("/dashboard/agents")
    revalidatePath(`/dashboard/agents/${id}`)
    redirect(`/dashboard/agents/${id}/edit`)
}

export async function deleteAgent(id: string) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({ where: { id } })
    if (!agent || agent.userId !== userId) redirect("/dashboard/agents")

    await prisma.agent.delete({ where: { id } })

    revalidatePath("/dashboard/agents")
    redirect("/dashboard/agents")
}

export async function duplicateAgent(id: string) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({
        where: { id },
        include: { products: { select: { productId: true } } },
    })
    if (!agent || agent.userId !== userId) redirect("/dashboard/agents")

    const copy = await prisma.agent.create({
        data: {
            name: `${agent.name} (cópia)`,
            description: agent.description,
            avatar: agent.avatar,
            systemPrompt: agent.systemPrompt,
            tone: agent.tone,
            model: agent.model,
            temperature: agent.temperature,
            maxTokens: agent.maxTokens,
            isActive: agent.isActive,
            personalidadeId: agent.personalidadeId,
            publicoId: agent.publicoId,
            userId,
            products: agent.products.length
                ? { create: agent.products.map((p) => ({ productId: p.productId })) }
                : undefined,
        },
    })

    revalidatePath("/dashboard/agents")
    redirect(`/dashboard/agents/${copy.id}`)
}

export async function toggleAgentStatus(id: string, isActive: boolean) {
    const userId = await requireSession()

    const agent = await prisma.agent.findUnique({ where: { id } })
    if (!agent || agent.userId !== userId) return { error: "Não autorizado" }

    await prisma.agent.update({ where: { id }, data: { isActive } })
    revalidatePath("/dashboard/agents")
    revalidatePath(`/dashboard/agents/${id}`)
}
