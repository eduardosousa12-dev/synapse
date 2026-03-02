"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { personalidadeSchema, publicoSchema } from "@/lib/validators"

async function requireSession() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")
    return session.user.id
}

// ==================== PERSONALIDADE ====================

export async function createPersonalidadeDna(formData: FormData) {
    const userId = await requireSession()

    const raw = {
        name: formData.get("name") as string,
        bio: (formData.get("bio") as string) || undefined,
        brandVoice: (formData.get("brandVoice") as string) || undefined,
        credentials: (formData.get("credentials") as string) || undefined,
        forbiddenWords: (formData.get("forbiddenWords") as string) || undefined,
    }

    const data = personalidadeSchema.parse(raw)

    const dna = await prisma.personalidadeDna.create({
        data: { ...data, userId },
    })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/personalidade")
    redirect(`/dashboard/dna/personalidade/${dna.id}`)
}

export async function updatePersonalidadeDna(id: string, formData: FormData) {
    const userId = await requireSession()

    const existing = await prisma.personalidadeDna.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) redirect("/dashboard/dna/personalidade")

    const raw = {
        name: formData.get("name") as string,
        bio: (formData.get("bio") as string) || undefined,
        brandVoice: (formData.get("brandVoice") as string) || undefined,
        credentials: (formData.get("credentials") as string) || undefined,
        forbiddenWords: (formData.get("forbiddenWords") as string) || undefined,
    }

    const data = personalidadeSchema.parse(raw)

    await prisma.personalidadeDna.update({
        where: { id },
        data,
    })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/personalidade")
    revalidatePath(`/dashboard/dna/personalidade/${id}`)
}

export async function deletePersonalidadeDna(id: string) {
    const userId = await requireSession()

    const existing = await prisma.personalidadeDna.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) return

    await prisma.personalidadeDna.delete({ where: { id } })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/personalidade")
    redirect("/dashboard/dna/personalidade")
}

// ==================== PÚBLICO ====================

export async function createPublicoDna(formData: FormData) {
    const userId = await requireSession()

    const raw = {
        name: formData.get("name") as string,
        idealClientProfile: (formData.get("idealClientProfile") as string) || undefined,
        persuasivePremise: (formData.get("persuasivePremise") as string) || undefined,
        testimonials: (formData.get("testimonials") as string) || undefined,
        keywords: (formData.get("keywords") as string) || undefined,
    }

    const data = publicoSchema.parse(raw)

    const dna = await prisma.publicoDna.create({
        data: { ...data, userId },
    })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/publico")
    redirect(`/dashboard/dna/publico/${dna.id}`)
}

export async function updatePublicoDna(id: string, formData: FormData) {
    const userId = await requireSession()

    const existing = await prisma.publicoDna.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) redirect("/dashboard/dna/publico")

    const raw = {
        name: formData.get("name") as string,
        idealClientProfile: (formData.get("idealClientProfile") as string) || undefined,
        persuasivePremise: (formData.get("persuasivePremise") as string) || undefined,
        testimonials: (formData.get("testimonials") as string) || undefined,
        keywords: (formData.get("keywords") as string) || undefined,
    }

    const data = publicoSchema.parse(raw)

    await prisma.publicoDna.update({
        where: { id },
        data,
    })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/publico")
    revalidatePath(`/dashboard/dna/publico/${id}`)
}

export async function deletePublicoDna(id: string) {
    const userId = await requireSession()

    const existing = await prisma.publicoDna.findUnique({ where: { id } })
    if (!existing || existing.userId !== userId) return

    await prisma.publicoDna.delete({ where: { id } })

    revalidatePath("/dashboard/dna")
    revalidatePath("/dashboard/dna/publico")
    redirect("/dashboard/dna/publico")
}
