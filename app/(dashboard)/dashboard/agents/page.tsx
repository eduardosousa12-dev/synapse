import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Bot, Plus, Settings, Sparkles } from "lucide-react"
import { AgentCardMenu } from "@/components/agents/agent-card-menu"

export default async function AgentsPage() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const agents = await prisma.agent.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            _count: { select: { conversations: true, products: true } },
        },
    })

    const toneLabel: Record<string, string> = {
        professional: "Profissional",
        friendly: "Amigável",
        casual: "Casual",
        formal: "Formal",
        energetic: "Energético",
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Agentes</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Gerencie suas personalidades de IA
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/agents/new">
                        <Plus className="h-4 w-4 mr-2" />
                        Criar Agente
                    </Link>
                </Button>
            </div>

            {/* Empty state */}
            {agents.length === 0 && (
                <Card className="bg-card border border-border">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <Bot className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">Nenhum agente ainda</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Crie seu primeiro agente de IA com personalidade, tom e conhecimento personalizados.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/agents/new">
                                <Plus className="h-4 w-4 mr-2" />
                                Criar primeiro agente
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Agents grid */}
            {agents.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {agents.map((agent) => (
                        <Card
                            key={agent.id}
                            className="relative bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer overflow-hidden"
                        >
                            {/* Clickable overlay — whole card goes to edit page */}
                            <Link
                                href={`/dashboard/agents/${agent.id}`}
                                className="absolute inset-0 z-0"
                                aria-label={`Editar ${agent.name}`}
                            />

                            <CardContent className="relative z-10 pt-5 pb-4 space-y-3">
                                {/* Header: avatar + name + status */}
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                        <Bot className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-foreground text-sm truncate">
                                            {agent.name}
                                        </p>
                                        <Badge
                                            variant={agent.isActive ? "default" : "secondary"}
                                            className="mt-1 text-xs px-1.5 py-0"
                                        >
                                            {agent.isActive ? "Ativo" : "Inativo"}
                                        </Badge>
                                    </div>
                                    {/* Dropdown menu — on top of the Link overlay */}
                                    <div className="relative z-20">
                                        <AgentCardMenu id={agent.id} name={agent.name} />
                                    </div>
                                </div>

                                {/* Description */}
                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                    {agent.description ?? "Sem descrição definida."}
                                </p>

                                {/* Tags row */}
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
                                        {toneLabel[agent.tone] ?? agent.tone}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {agent._count.conversations} conversa{agent._count.conversations !== 1 ? "s" : ""} · {agent._count.products} produto{agent._count.products !== 1 ? "s" : ""}
                                    </span>
                                </div>

                                {/* Footer actions */}
                                <div className="flex items-center gap-2 pt-2 border-t border-border">
                                    <Button
                                        asChild
                                        variant="default"
                                        size="sm"
                                        className="flex-1 relative z-20 text-xs"
                                    >
                                        <Link href={`/dashboard/agents/${agent.id}`}>
                                            <Sparkles className="h-3.5 w-3.5 mr-1" />
                                            Usar Agente
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="relative z-20 text-xs px-3"
                                    >
                                        <Link href={`/dashboard/agents/${agent.id}/edit`}>
                                            <Settings className="h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
