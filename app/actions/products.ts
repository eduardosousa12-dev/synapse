"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { productSchema } from "@/lib/validators"

async function requireSession() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")
    return session.user.id
}

export async function createProduct(formData: FormData) {
    const userId = await requireSession()

    const raw = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: formData.get("price") ? parseFloat(formData.get("price") as string) : undefined,
        category: formData.get("category") as string,
        benefits: formData.get("benefits") as string,
        targetAudience: formData.get("targetAudience") as string,
        objections: formData.get("objections") as string,
        keywords: formData.get("keywords") as string,
        problem: formData.get("problem") as string,
        solution: formData.get("solution") as string,
        offer: formData.get("offer") as string,
    }

    const parsed = productSchema.safeParse(raw)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    const product = await prisma.product.create({
        data: { ...parsed.data, userId },
    })

    revalidatePath("/dashboard/products")
    redirect(`/dashboard/products/${product.id}`)
}

export async function updateProduct(id: string, formData: FormData) {
    const userId = await requireSession()

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product || product.userId !== userId) redirect("/dashboard/products")

    const raw = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: formData.get("price") ? parseFloat(formData.get("price") as string) : undefined,
        category: formData.get("category") as string,
        benefits: formData.get("benefits") as string,
        targetAudience: formData.get("targetAudience") as string,
        objections: formData.get("objections") as string,
        keywords: formData.get("keywords") as string,
        problem: formData.get("problem") as string,
        solution: formData.get("solution") as string,
        offer: formData.get("offer") as string,
    }

    const parsed = productSchema.safeParse(raw)
    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors }
    }

    await prisma.product.update({ where: { id }, data: parsed.data })

    revalidatePath("/dashboard/products")
    revalidatePath(`/dashboard/products/${id}`)
    redirect(`/dashboard/products/${id}`)
}

export async function deleteProduct(id: string) {
    const userId = await requireSession()

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product || product.userId !== userId) redirect("/dashboard/products")

    await prisma.product.delete({ where: { id } })

    revalidatePath("/dashboard/products")
    redirect("/dashboard/products")
}

export async function duplicateProduct(id: string) {
    const userId = await requireSession()

    const product = await prisma.product.findUnique({
        where: { id },
        include: { knowledgeBase: true },
    })
    if (!product || product.userId !== userId) redirect("/dashboard/products")

    const copy = await prisma.product.create({
        data: {
            name: `${product.name} (cópia)`,
            description: product.description,
            price: product.price,
            category: product.category,
            benefits: product.benefits,
            targetAudience: product.targetAudience,
            objections: product.objections,
            keywords: product.keywords,
            problem: product.problem,
            solution: product.solution,
            offer: product.offer,
            userId,
            knowledgeBase: product.knowledgeBase.length
                ? {
                    create: product.knowledgeBase.map((e) => ({
                        title: e.title,
                        content: e.content,
                        type: e.type,
                    })),
                }
                : undefined,
        },
    })

    revalidatePath("/dashboard/products")
    redirect(`/dashboard/products/${copy.id}`)
}

// ── Knowledge base entries ─────────────────────────────────────────────────

export async function createKnowledgeEntry(productId: string, formData: FormData) {
    const userId = await requireSession()

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product || product.userId !== userId) return { error: "Não autorizado" }

    const title = (formData.get("title") as string).trim()
    const content = (formData.get("content") as string).trim()
    const type = (formData.get("type") as string) || "FAQ"

    if (!title || !content) return { error: "Título e conteúdo são obrigatórios" }

    await prisma.knowledgeEntry.create({
        data: { productId, title, content, type: type as never },
    })

    revalidatePath(`/dashboard/products/${productId}`)
}

export async function updateKnowledgeEntry(id: string, formData: FormData) {
    const userId = await requireSession()

    const entry = await prisma.knowledgeEntry.findUnique({
        where: { id },
        include: { product: { select: { userId: true } } },
    })
    if (!entry || entry.product.userId !== userId) return { error: "Não autorizado" }

    const title = (formData.get("title") as string).trim()
    const content = (formData.get("content") as string).trim()
    const type = (formData.get("type") as string) || entry.type

    if (!title || !content) return { error: "Título e conteúdo são obrigatórios" }

    await prisma.knowledgeEntry.update({
        where: { id },
        data: { title, content, type: type as never },
    })

    revalidatePath(`/dashboard/products/${entry.productId}`)
}

export async function deleteKnowledgeEntry(id: string) {
    const userId = await requireSession()

    const entry = await prisma.knowledgeEntry.findUnique({
        where: { id },
        include: { product: { select: { userId: true, id: true } } },
    })
    if (!entry || entry.product.userId !== userId) return { error: "Não autorizado" }

    await prisma.knowledgeEntry.delete({ where: { id } })

    revalidatePath(`/dashboard/products/${entry.product.id}`)
}
