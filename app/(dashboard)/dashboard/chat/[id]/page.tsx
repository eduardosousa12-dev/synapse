import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { ChatInterface } from "@/components/chat/chat-interface"
import { NewConversationButton } from "@/components/chat/new-conversation-button"
import Link from "next/link"
import { MessageSquare, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function ConversationPage({ params }: PageProps) {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [conversation, conversations, agents] = await Promise.all([
        prisma.conversation.findUnique({
            where: { id },
            include: {
                agent: { select: { id: true, name: true, description: true, tone: true } },
                messages: {
                    orderBy: { createdAt: "asc" },
                    select: { id: true, role: true, content: true, createdAt: true },
                },
            },
        }),
        prisma.conversation.findMany({
            where: { userId: session.user.id },
            orderBy: { updatedAt: "desc" },
            select: {
                id: true,
                title: true,
                updatedAt: true,
                agent: { select: { name: true } },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: { content: true },
                },
            },
        }),
        prisma.agent.findMany({
            where: { userId: session.user.id, isActive: true },
            orderBy: { name: "asc" },
            select: { id: true, name: true, description: true, tone: true },
        }),
    ])

    if (!conversation || conversation.userId !== session.user.id) notFound()

    return (
        <div className="flex h-[calc(100vh-3.5rem)] -m-4 md:-m-6 overflow-hidden">
            {/* Left panel — conversation list */}
            <div className="hidden md:flex w-72 flex-col border-r border-border bg-card shrink-0">
                <div className="flex items-center justify-between p-3 border-b border-border">
                    <Link
                        href="/dashboard/chat"
                        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Chat
                    </Link>
                    <NewConversationButton agents={agents} />
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {conversations.map((conv) => (
                        <Link key={conv.id} href={`/dashboard/chat/${conv.id}`}>
                            <div className={cn(
                                "flex items-start gap-2.5 px-3 py-2.5 rounded-lg transition-colors cursor-pointer",
                                conv.id === id
                                    ? "bg-primary/10 text-primary"
                                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                            )}>
                                <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <p className={cn(
                                        "text-xs font-medium truncate",
                                        conv.id === id ? "text-primary" : "text-foreground"
                                    )}>
                                        {conv.title ?? "Nova conversa"}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                                        {conv.agent.name} · {new Date(conv.updatedAt).toLocaleDateString("pt-BR")}
                                    </p>
                                    {conv.messages[0] && (
                                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                                            {conv.messages[0].content}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Right panel — chat */}
            <div className="flex-1 min-w-0">
                <ChatInterface
                    conversationId={conversation.id}
                    agent={conversation.agent}
                    initialMessages={conversation.messages.map((m) => ({
                        ...m,
                        role: m.role as "USER" | "ASSISTANT" | "SYSTEM",
                    }))}
                />
            </div>
        </div>
    )
}
