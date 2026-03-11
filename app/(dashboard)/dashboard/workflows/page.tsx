import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Workflow, Plus, Play, Settings } from "lucide-react"

export default async function WorkflowsPage() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const workflows = await prisma.workflow.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            agent: { select: { name: true } },
        },
    })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Fluxos</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Templates de prompts com múltiplos passos
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/workflows/new">
                        <Plus className="h-4 w-4 mr-2" />
                        Criar Fluxo
                    </Link>
                </Button>
            </div>

            {workflows.length === 0 && (
                <Card className="bg-card border border-border">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <Workflow className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">Nenhum fluxo ainda</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Crie fluxos com múltiplos passos para automatizar suas gerações de conteúdo.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/workflows/new">
                                <Plus className="h-4 w-4 mr-2" />
                                Criar primeiro fluxo
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {workflows.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {workflows.map((workflow) => {
                        const steps = workflow.steps as { order: number; title: string; prompt: string }[]
                        return (
                            <Card
                                key={workflow.id}
                                className="relative bg-card border border-border hover:border-primary/30 transition-colors overflow-hidden"
                            >
                                <CardContent className="pt-5 pb-4 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                            <Workflow className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-foreground text-sm truncate">
                                                {workflow.name}
                                            </p>
                                            {workflow.agent && (
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    Agente: {workflow.agent.name}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {workflow.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                            {workflow.description}
                                        </p>
                                    )}

                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary" className="text-xs">
                                            {steps.length} passo{steps.length !== 1 ? "s" : ""}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                                        <Button asChild variant="default" size="sm" className="flex-1 text-xs">
                                            <Link href={`/dashboard/workflows/${workflow.id}/run`}>
                                                <Play className="h-3.5 w-3.5 mr-1" />
                                                Executar
                                            </Link>
                                        </Button>
                                        <Button asChild variant="outline" size="sm" className="text-xs px-3">
                                            <Link href={`/dashboard/workflows/${workflow.id}/edit`}>
                                                <Settings className="h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
