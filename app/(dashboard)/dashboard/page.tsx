import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bot, Package, MessageSquare, Zap, Plus, ArrowRight } from "lucide-react"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import Link from "next/link"

export default async function DashboardPage() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const [agentCount, productCount, conversationCount, messageCount, recentAgents, recentConversations] = await Promise.all([
        prisma.agent.count({ where: { userId } }),
        prisma.product.count({ where: { userId } }),
        prisma.conversation.count({ where: { userId } }),
        prisma.message.count({ where: { conversation: { userId } } }),
        prisma.agent.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: 3,
            select: { id: true, name: true, description: true, createdAt: true },
        }),
        prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: { id: true, title: true, updatedAt: true, agent: { select: { name: true } } },
        }),
    ])

    const stats = [
        { title: "Agentes", value: agentCount, description: "Personalidades criadas", icon: Bot },
        { title: "Produtos", value: productCount, description: "Produtos na base", icon: Package },
        { title: "Conversas", value: conversationCount, description: "Interações realizadas", icon: MessageSquare },
        { title: "Mensagens", value: messageCount, description: "Trocas com agentes", icon: Zap },
    ]

    const quickActions = [
        { label: "Criar Agente", description: "Configure uma nova personalidade de IA", href: "/dashboard/agents/new", icon: Bot },
        { label: "Adicionar Produto", description: "Adicione produtos à sua base de conhecimento", href: "/dashboard/products/new", icon: Package },
        { label: "Iniciar Chat", description: "Converse com um agente existente", href: "/dashboard/chat", icon: MessageSquare },
    ]

    const firstName = session?.user?.name?.split(" ")[0] ?? "usuário"

    return (
        <div className="space-y-8">
            {/* Boas-vindas */}
            <div>
                <p className="text-muted-foreground text-sm">Bem-vindo de volta,</p>
                <h2 className="text-2xl font-bold tracking-tight mt-0.5">{firstName}</h2>
            </div>

            {/* Métricas */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="bg-card border border-border overflow-hidden">
                        <div className="h-0.5 w-full bg-primary" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Ações rápidas */}
            <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Ações rápidas
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                    {quickActions.map((action) => (
                        <Link key={action.href} href={action.href}>
                            <Card className="bg-card border border-border hover:border-primary/50 hover:bg-muted/30 transition-colors cursor-pointer group">
                                <CardContent className="pt-5 pb-5">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                                <action.icon className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm text-foreground">{action.label}</p>
                                                <p className="text-xs text-muted-foreground mt-0.5">{action.description}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Atividade recente + Agentes recentes */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Atividade recente */}
                <Card className="bg-card border border-border">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold">Atividade Recente</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentConversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <MessageSquare className="h-8 w-8 text-muted-foreground/40 mb-2" />
                                <p className="text-sm text-muted-foreground">Nenhuma conversa ainda.</p>
                                <Link href="/dashboard/chat" className="text-xs text-primary hover:underline mt-1">
                                    Iniciar primeiro chat →
                                </Link>
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {recentConversations.map((conv) => (
                                    <li key={conv.id}>
                                        <Link href={`/dashboard/chat/${conv.id}`} className="flex items-center gap-3 group">
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-muted shrink-0">
                                                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                                                    {conv.title ?? "Conversa sem título"}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {conv.agent?.name ?? "Agente"} · {new Date(conv.updatedAt).toLocaleDateString("pt-BR")}
                                                </p>
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                {/* Agentes recentes */}
                <Card className="bg-card border border-border">
                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-semibold">Seus Agentes</CardTitle>
                        {recentAgents.length > 0 && (
                            <Link href="/dashboard/agents" className="text-xs text-primary hover:underline">
                                Ver todos
                            </Link>
                        )}
                    </CardHeader>
                    <CardContent>
                        {recentAgents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <Bot className="h-8 w-8 text-muted-foreground/40 mb-2" />
                                <p className="text-sm text-muted-foreground">Nenhum agente criado.</p>
                                <Link href="/dashboard/agents/new" className="text-xs text-primary hover:underline mt-1">
                                    Criar primeiro agente →
                                </Link>
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {recentAgents.map((agent) => (
                                    <li key={agent.id}>
                                        <Link href={`/dashboard/agents/${agent.id}`} className="flex items-center gap-3 group">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                                <Bot className="h-4 w-4 text-primary" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                                                    {agent.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">{agent.description ?? "Agente de IA"}</p>
                                            </div>
                                            <Plus className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 rotate-45" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
