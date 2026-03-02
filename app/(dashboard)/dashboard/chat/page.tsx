import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"
import { NewConversationButton } from "@/components/chat/new-conversation-button"
import Link from "next/link"

export default async function ChatPage() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const [conversations, agents] = await Promise.all([
        prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            include: {
                agent: { select: { id: true, name: true, tone: true } },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: { content: true, role: true },
                },
                _count: { select: { messages: true } },
            },
        }),
        prisma.agent.findMany({
            where: { userId, isActive: true },
            orderBy: { name: "asc" },
            select: { id: true, name: true, description: true, tone: true },
        }),
    ])

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Chat</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Converse com seus agentes de IA
                    </p>
                </div>
                <NewConversationButton agents={agents} />
            </div>

            {conversations.length === 0 && (
                <Card className="bg-card border border-border">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <MessageSquare className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">Nenhuma conversa ainda</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Inicie uma conversa com um de seus agentes para começar.
                        </p>
                        <NewConversationButton agents={agents} />
                    </CardContent>
                </Card>
            )}

            {conversations.length > 0 && (
                <div className="space-y-2">
                    {conversations.map((conv) => {
                        const lastMsg = conv.messages[0]
                        return (
                            <Link key={conv.id} href={`/dashboard/chat/${conv.id}`}>
                                <Card className="bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer">
                                    <CardContent className="py-4 flex items-center gap-4">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                            <MessageSquare className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium text-foreground truncate">
                                                    {conv.title ?? "Nova conversa"}
                                                </p>
                                                <span className="text-xs text-muted-foreground shrink-0">
                                                    · {conv.agent.name}
                                                </span>
                                            </div>
                                            {lastMsg && (
                                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                                    {lastMsg.role === "USER" ? "Você: " : ""}{lastMsg.content}
                                                </p>
                                            )}
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(conv.updatedAt).toLocaleDateString("pt-BR")}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {conv._count.messages} msg{conv._count.messages !== 1 ? "s" : ""}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
