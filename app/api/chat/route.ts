import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { conversationId, message, model: modelOverride } = await req.json()
    if (!conversationId || !message?.trim()) {
        return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    }

    // Load conversation with full agent + products + knowledge + DNA
    const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
            agent: {
                include: {
                    personalidade: true,
                    publico: true,
                    products: {
                        include: {
                            product: {
                                include: { knowledgeBase: true },
                            },
                        },
                    },
                },
            },
            messages: {
                orderBy: { createdAt: "asc" },
                take: 20, // last 20 messages for context
            },
        },
    })

    if (!conversation || conversation.userId !== session.user.id) {
        return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 })
    }

    // Save user message
    await prisma.message.create({
        data: {
            conversationId,
            role: "USER",
            content: message.trim(),
        },
    })

    // Build n8n payload
    const payload = {
        sessionId: conversationId,
        userId: session.user.id,
        message: message.trim(),
        agent: {
            name: conversation.agent.name,
            systemPrompt: conversation.agent.systemPrompt,
            tone: conversation.agent.tone,
            model: modelOverride || conversation.agent.model,
            temperature: conversation.agent.temperature,
            maxTokens: conversation.agent.maxTokens,
        },
        products: conversation.agent.products.map((ap) => ({
            name: ap.product.name,
            description: ap.product.description,
            price: ap.product.price,
            benefits: ap.product.benefits,
            targetAudience: ap.product.targetAudience,
            objections: ap.product.objections,
            keywords: ap.product.keywords,
            problem: ap.product.problem,
            solution: ap.product.solution,
            offer: ap.product.offer,
            knowledgeBase: ap.product.knowledgeBase.map((e) => ({
                title: e.title,
                content: e.content,
                type: e.type,
            })),
        })),
        dna: {
            personalidade: conversation.agent.personalidade ? {
                bio: conversation.agent.personalidade.bio,
                brandVoice: conversation.agent.personalidade.brandVoice,
                credentials: conversation.agent.personalidade.credentials,
                forbiddenWords: conversation.agent.personalidade.forbiddenWords,
            } : null,
            publico: conversation.agent.publico ? {
                idealClientProfile: conversation.agent.publico.idealClientProfile,
                persuasivePremise: conversation.agent.publico.persuasivePremise,
                testimonials: conversation.agent.publico.testimonials,
                keywords: conversation.agent.publico.keywords,
            } : null,
        },
        history: conversation.messages.map((m) => ({
            role: m.role,
            content: m.content,
        })),
    }

    // Call n8n webhook
    const webhookUrl = process.env.N8N_WEBHOOK_URL
    if (!webhookUrl) {
        return NextResponse.json({ error: "Webhook não configurado" }, { status: 503 })
    }

    let responseText: string
    try {
        const n8nRes = await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        })

        if (!n8nRes.ok) {
            throw new Error(`n8n retornou ${n8nRes.status}`)
        }

        const data = await n8nRes.json()
        // Handle multiple possible response formats from n8n
        responseText =
            data?.response ??
            data?.output ??
            data?.text ??
            data?.message ??
            (Array.isArray(data) ? data[0]?.response ?? data[0]?.output : null) ??
            "Não foi possível obter uma resposta."
    } catch (err) {
        console.error("[chat/route] n8n error:", err)
        return NextResponse.json(
            { error: "Erro ao se comunicar com o agente. Tente novamente." },
            { status: 502 }
        )
    }

    // Save assistant message
    const assistantMessage = await prisma.message.create({
        data: {
            conversationId,
            role: "ASSISTANT",
            content: responseText,
            model: modelOverride || conversation.agent.model,
        },
    })

    // Auto-generate title from first user message (only once)
    if (!conversation.title && conversation.messages.length === 0) {
        const title = message.trim().slice(0, 60) + (message.trim().length > 60 ? "..." : "")
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { title, updatedAt: new Date() },
        })
    } else {
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() },
        })
    }

    return NextResponse.json({
        id: assistantMessage.id,
        role: "ASSISTANT",
        content: responseText,
    })
}
