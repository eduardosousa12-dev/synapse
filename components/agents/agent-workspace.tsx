"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import { Loader2, Settings, Sparkles, User2, Users, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ModelSelector } from "@/components/chat/model-selector"
import { DEFAULT_MODEL } from "@/lib/models"

interface DnaOption {
    id: string
    name: string
}

interface Message {
    id: string
    role: "USER" | "ASSISTANT"
    content: string
}

interface AgentWorkspaceProps {
    agent: {
        id: string
        name: string
        description: string | null
        personalidadeId: string | null
        publicoId: string | null
        model: string
    }
    personalidades: DnaOption[]
    publicos: DnaOption[]
    conversationId: string
    initialMessages: Message[]
}

export function AgentWorkspace({
    agent,
    personalidades,
    publicos,
    conversationId,
    initialMessages,
}: AgentWorkspaceProps) {
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(false)
    const [output, setOutput] = useState("")
    const [history, setHistory] = useState<Message[]>(initialMessages)
    const [selectedModel, setSelectedModel] = useState(agent.model || DEFAULT_MODEL)
    const [personalidadeId, setPersonalidadeId] = useState(agent.personalidadeId ?? "none")
    const [publicoId, setPublicoId] = useState(agent.publicoId ?? "none")
    const [referenceContent, setReferenceContent] = useState("")
    const [copied, setCopied] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    async function handleGenerate() {
        const text = input.trim()
        if (!text || loading) return

        // Build full message: instructions + reference content
        const fullMessage = referenceContent.trim()
            ? `${text}\n\n---\nConteúdo de referência:\n${referenceContent.trim()}`
            : text

        setLoading(true)
        setOutput("")

        // Add user message to history
        const userMsg: Message = { id: `temp-${Date.now()}`, role: "USER", content: text }
        setHistory((prev) => [...prev, userMsg])

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    conversationId,
                    message: fullMessage,
                    model: selectedModel,
                }),
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || "Erro ao gerar resposta")
            }

            const data = await res.json()
            setOutput(data.content)
            setInput("")

            // Add assistant message to history
            const assistantMsg: Message = { id: data.id, role: "ASSISTANT", content: data.content }
            setHistory((prev) => [...prev, assistantMsg])
        } catch (err) {
            setOutput(`Erro: ${err instanceof Error ? err.message : "Falha na comunicação"}`)
        } finally {
            setLoading(false)
        }
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleGenerate()
        }
    }

    async function handleCopy() {
        if (!output) return
        await navigator.clipboard.writeText(output)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    // Show last assistant output from history if no current output
    const displayOutput = output || (
        history.length > 0
            ? history.filter((m) => m.role === "ASSISTANT").pop()?.content
            : null
    )

    return (
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 md:-m-6">
            {/* Left Panel — Config + Input */}
            <div className="w-[420px] shrink-0 border-r border-border flex flex-col bg-card/50">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <div>
                        <h2 className="text-lg font-semibold">{agent.name}</h2>
                        {agent.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{agent.description}</p>
                        )}
                    </div>
                    <Link href={`/dashboard/agents/${agent.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Settings className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>

                {/* Config */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            DNA de Campanha
                        </p>

                        {personalidades.length > 0 && (
                            <div className="space-y-1.5 mb-3">
                                <Label className="text-xs flex items-center gap-1.5">
                                    <User2 className="h-3 w-3 text-primary" />
                                    Personalidade
                                </Label>
                                <Select value={personalidadeId} onValueChange={setPersonalidadeId}>
                                    <SelectTrigger className="h-9 bg-muted border-border text-sm">
                                        <SelectValue placeholder="Selecionar..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhuma</SelectItem>
                                        {personalidades.map((p) => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {publicos.length > 0 && (
                            <div className="space-y-1.5">
                                <Label className="text-xs flex items-center gap-1.5">
                                    <Users className="h-3 w-3 text-primary" />
                                    Público
                                </Label>
                                <Select value={publicoId} onValueChange={setPublicoId}>
                                    <SelectTrigger className="h-9 bg-muted border-border text-sm">
                                        <SelectValue placeholder="Selecionar..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhum</SelectItem>
                                        {publicos.map((p) => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Instruções para o Agente
                        </Label>
                        <Textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Exemplos:\n- "Crie um carrossel sobre X"\n- "Escreva um anúncio para Y"\n- "Faça 10 variações do hook abaixo: [...]"`}
                            rows={10}
                            className="bg-muted border-border resize-none text-sm leading-relaxed"
                        />
                        <p className="text-xs text-muted-foreground">
                            Digite instruções, referências ou contexto extra para o agente.
                        </p>
                    </div>

                    {/* Reference Content */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Conteúdo de Referência
                        </Label>
                        <Textarea
                            value={referenceContent}
                            onChange={(e) => setReferenceContent(e.target.value)}
                            placeholder={`Cole aqui informações, textos, transcrições, referências ou qualquer conteúdo que o agente deva considerar.`}
                            rows={5}
                            className="bg-muted border-border resize-none text-sm leading-relaxed"
                        />
                        <p className="text-xs text-muted-foreground">
                            Informações extras que o agente deve levar em consideração.
                        </p>
                    </div>

                    {/* History */}
                    {history.filter((m) => m.role === "USER").length > 0 && (
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Histórico
                            </p>
                            <div className="space-y-1 max-h-40 overflow-y-auto">
                                {history
                                    .filter((m) => m.role === "USER")
                                    .slice(-5)
                                    .reverse()
                                    .map((m, i) => (
                                        <button
                                            key={m.id || i}
                                            type="button"
                                            onClick={() => setInput(m.content)}
                                            className="w-full text-left text-xs text-muted-foreground hover:text-foreground px-2 py-1.5 rounded hover:bg-muted transition-colors truncate"
                                        >
                                            {m.content.slice(0, 80)}{m.content.length > 80 ? "..." : ""}
                                        </button>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer — Model + Generate */}
                <div className="px-5 py-3 border-t border-border flex items-center justify-between">
                    <ModelSelector value={selectedModel} onChange={setSelectedModel} />
                    <Button onClick={handleGenerate} disabled={loading || !input.trim()} size="sm">
                        {loading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Sparkles className="h-4 w-4 mr-2" />
                        )}
                        Gerar
                    </Button>
                </div>
            </div>

            {/* Right Panel — Output */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Output Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h3 className="text-sm font-semibold">Documento</h3>
                    {displayOutput && (
                        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-7 text-xs gap-1.5">
                            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copied ? "Copiado" : "Copiar"}
                        </Button>
                    )}
                </div>

                {/* Output Content */}
                <div className="flex-1 overflow-y-auto px-6 py-6">
                    {loading ? (
                        <div className="flex items-center gap-3 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span className="text-sm">Gerando resposta...</span>
                        </div>
                    ) : displayOutput ? (
                        <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
                            {displayOutput}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <Sparkles className="h-10 w-10 text-muted-foreground/30 mb-3" />
                            <p className="text-sm text-muted-foreground">
                                Escreva instruções no painel ao lado e clique em <strong>Gerar</strong>
                            </p>
                            <p className="text-xs text-muted-foreground/60 mt-1">
                                A resposta do agente aparecerá aqui
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
