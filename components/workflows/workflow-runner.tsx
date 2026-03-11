"use client"

import { useState } from "react"
import { Loader2, Play, Check, Copy, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ModelSelector } from "@/components/chat/model-selector"
import { DEFAULT_MODEL } from "@/lib/models"
import { cn } from "@/lib/utils"
import type { WorkflowStep } from "@/lib/validators"

interface AgentOption {
    id: string
    name: string
}

interface WorkflowRunnerProps {
    workflow: {
        id: string
        name: string
        agentId: string | null
        steps: WorkflowStep[]
    }
    agents: AgentOption[]
    conversationId: string
}

interface StepResult {
    status: "pending" | "running" | "done" | "error"
    output: string
}

export function WorkflowRunner({ workflow, agents, conversationId }: WorkflowRunnerProps) {
    const [agentId, setAgentId] = useState(workflow.agentId ?? "none")
    const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL)
    const [running, setRunning] = useState(false)
    const [currentStep, setCurrentStep] = useState(-1)
    const [results, setResults] = useState<StepResult[]>(
        workflow.steps.map(() => ({ status: "pending", output: "" }))
    )
    const [variables, setVariables] = useState<Record<string, string>>({})
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    // Extract {{variables}} from all prompts
    const allVars = new Set<string>()
    for (const step of workflow.steps) {
        const matches = step.prompt.match(/\{\{(\w+)\}\}/g)
        if (matches) {
            matches.forEach((m) => allVars.add(m.replace(/\{\{|\}\}/g, "")))
        }
    }
    const variableList = Array.from(allVars)

    function replaceVariables(text: string, prevOutput?: string): string {
        let result = text
        for (const [key, value] of Object.entries(variables)) {
            result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value)
        }
        if (prevOutput) {
            result = `Contexto do passo anterior:\n${prevOutput}\n\n---\n\n${result}`
        }
        return result
    }

    async function runAll() {
        if (agentId === "none") return
        setRunning(true)
        setCurrentStep(0)

        const newResults: StepResult[] = workflow.steps.map(() => ({
            status: "pending",
            output: "",
        }))
        setResults([...newResults])

        let previousOutput = ""

        for (let i = 0; i < workflow.steps.length; i++) {
            setCurrentStep(i)
            newResults[i] = { status: "running", output: "" }
            setResults([...newResults])

            const prompt = replaceVariables(
                workflow.steps[i].prompt,
                i > 0 ? previousOutput : undefined
            )

            try {
                const res = await fetch("/api/chat", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        conversationId,
                        message: prompt,
                        model: selectedModel,
                    }),
                })

                if (!res.ok) {
                    const err = await res.json()
                    throw new Error(err.error || `Erro no passo ${i + 1}`)
                }

                const data = await res.json()
                previousOutput = data.content
                newResults[i] = { status: "done", output: data.content }
            } catch (err) {
                newResults[i] = {
                    status: "error",
                    output: err instanceof Error ? err.message : "Erro desconhecido",
                }
                setResults([...newResults])
                break
            }

            setResults([...newResults])
        }

        setCurrentStep(-1)
        setRunning(false)
    }

    async function handleCopy(index: number) {
        await navigator.clipboard.writeText(results[index].output)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 md:-m-6">
            {/* Left — Config */}
            <div className="w-[380px] shrink-0 border-r border-border flex flex-col bg-card/50">
                <div className="px-5 py-4 border-b border-border">
                    <h2 className="text-lg font-semibold">{workflow.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {workflow.steps.length} passo{workflow.steps.length !== 1 ? "s" : ""}
                    </p>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                    {/* Agent select */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Agente
                        </Label>
                        <Select value={agentId} onValueChange={setAgentId}>
                            <SelectTrigger className="h-9 bg-muted border-border text-sm">
                                <SelectValue placeholder="Selecionar agente..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Selecionar...</SelectItem>
                                {agents.map((a) => (
                                    <SelectItem key={a.id} value={a.id}>
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Variables */}
                    {variableList.length > 0 && (
                        <div className="space-y-3">
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Variáveis
                            </Label>
                            {variableList.map((v) => (
                                <div key={v} className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">{`{{${v}}}`}</Label>
                                    <Textarea
                                        value={variables[v] ?? ""}
                                        onChange={(e) =>
                                            setVariables((prev) => ({ ...prev, [v]: e.target.value }))
                                        }
                                        placeholder={`Valor para ${v}...`}
                                        rows={2}
                                        className="bg-muted border-border resize-none text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Steps preview */}
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Passos
                        </Label>
                        {workflow.steps.map((step, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors",
                                    results[i].status === "done"
                                        ? "border-green-500/30 bg-green-500/5 text-green-400"
                                        : results[i].status === "running"
                                          ? "border-primary/30 bg-primary/5 text-primary"
                                          : results[i].status === "error"
                                            ? "border-destructive/30 bg-destructive/5 text-destructive"
                                            : "border-border text-muted-foreground"
                                )}
                            >
                                <span className="text-xs font-mono font-bold w-5 shrink-0">
                                    {results[i].status === "done" ? (
                                        <Check className="h-3.5 w-3.5" />
                                    ) : results[i].status === "running" ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        `${i + 1}`
                                    )}
                                </span>
                                <span className="truncate">{step.title || `Passo ${i + 1}`}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-border flex items-center justify-between">
                    <ModelSelector value={selectedModel} onChange={setSelectedModel} />
                    <Button
                        onClick={runAll}
                        disabled={running || agentId === "none"}
                        size="sm"
                    >
                        {running ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Play className="h-4 w-4 mr-2" />
                        )}
                        Executar
                    </Button>
                </div>
            </div>

            {/* Right — Results */}
            <div className="flex-1 flex flex-col min-w-0">
                <div className="px-6 py-4 border-b border-border">
                    <h3 className="text-sm font-semibold">Resultados</h3>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                    {results.every((r) => r.status === "pending") ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <ChevronRight className="h-10 w-10 text-muted-foreground/30 mb-3" />
                            <p className="text-sm text-muted-foreground">
                                Selecione um agente, preencha as variáveis e clique em <strong>Executar</strong>
                            </p>
                        </div>
                    ) : (
                        results.map((result, i) => {
                            if (result.status === "pending") return null
                            return (
                                <div key={i} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-semibold text-primary uppercase tracking-wider">
                                            {workflow.steps[i].title || `Passo ${i + 1}`}
                                        </h4>
                                        {result.status === "done" && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleCopy(i)}
                                                className="h-6 text-xs gap-1"
                                            >
                                                {copiedIndex === i ? (
                                                    <Check className="h-3 w-3" />
                                                ) : (
                                                    <Copy className="h-3 w-3" />
                                                )}
                                                {copiedIndex === i ? "Copiado" : "Copiar"}
                                            </Button>
                                        )}
                                    </div>
                                    <div
                                        className={cn(
                                            "rounded-lg border p-4 text-sm whitespace-pre-wrap",
                                            result.status === "running"
                                                ? "border-primary/20 bg-primary/5"
                                                : result.status === "error"
                                                  ? "border-destructive/20 bg-destructive/5 text-destructive"
                                                  : "border-border bg-muted/30"
                                        )}
                                    >
                                        {result.status === "running" ? (
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Gerando...
                                            </div>
                                        ) : (
                                            result.output
                                        )}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        </div>
    )
}
