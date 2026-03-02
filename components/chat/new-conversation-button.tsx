"use client"

import { useState, useTransition } from "react"
import { Plus, Bot, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { createConversation } from "@/app/actions/chat"

interface Agent {
    id: string
    name: string
    description: string | null
    tone: string
}

interface NewConversationButtonProps {
    agents: Agent[]
}

export function NewConversationButton({ agents }: NewConversationButtonProps) {
    const [open, setOpen] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleCreate(agentId: string) {
        setSelectedId(agentId)
        startTransition(async () => {
            await createConversation(agentId)
            setOpen(false)
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Nova conversa
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
                <DialogHeader>
                    <DialogTitle>Escolha um agente</DialogTitle>
                    <DialogDescription>
                        Selecione o agente com quem deseja conversar.
                    </DialogDescription>
                </DialogHeader>

                {agents.length === 0 ? (
                    <div className="text-center py-8">
                        <Bot className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                            Nenhum agente disponível. Crie um agente primeiro.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2 mt-2">
                        {agents.map((agent) => (
                            <button
                                key={agent.id}
                                onClick={() => handleCreate(agent.id)}
                                disabled={isPending}
                                className="w-full flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/60 hover:border-primary/40 transition-colors text-left disabled:opacity-50"
                            >
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                    {isPending && selectedId === agent.id
                                        ? <Loader2 className="h-4 w-4 text-primary animate-spin" />
                                        : <Bot className="h-4 w-4 text-primary" />
                                    }
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-foreground truncate">{agent.name}</p>
                                    <p className="text-xs text-muted-foreground truncate capitalize">
                                        {agent.description ?? agent.tone}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
