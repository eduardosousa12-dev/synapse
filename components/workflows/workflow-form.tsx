"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createWorkflow, updateWorkflow } from "@/app/actions/workflows"
import type { WorkflowStep } from "@/lib/validators"

interface AgentOption {
    id: string
    name: string
}

interface WorkflowData {
    id: string
    name: string
    description: string | null
    agentId: string | null
    steps: WorkflowStep[]
}

interface WorkflowFormProps {
    workflow?: WorkflowData
    agents: AgentOption[]
}

export function WorkflowForm({ workflow, agents }: WorkflowFormProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [errors, setErrors] = useState<Record<string, string[]>>({})
    const [name, setName] = useState(workflow?.name ?? "")
    const [description, setDescription] = useState(workflow?.description ?? "")
    const [agentId, setAgentId] = useState(workflow?.agentId ?? "none")
    const [steps, setSteps] = useState<WorkflowStep[]>(
        workflow?.steps.length
            ? workflow.steps
            : [{ order: 1, title: "", prompt: "" }]
    )

    function addStep() {
        setSteps((prev) => [
            ...prev,
            { order: prev.length + 1, title: "", prompt: "" },
        ])
    }

    function removeStep(index: number) {
        setSteps((prev) =>
            prev
                .filter((_, i) => i !== index)
                .map((s, i) => ({ ...s, order: i + 1 }))
        )
    }

    function updateStep(index: number, field: "title" | "prompt", value: string) {
        setSteps((prev) =>
            prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
        )
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setErrors({})

        const data = {
            name,
            description: description || undefined,
            agentId: agentId === "none" ? undefined : agentId,
            steps,
        }

        startTransition(async () => {
            const result = workflow
                ? await updateWorkflow(workflow.id, data)
                : await createWorkflow(data)

            if (result?.error) {
                setErrors(result.error as Record<string, string[]>)
            }
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Info básica */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Informações do Fluxo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome *</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Gerador de Carrossel"
                            required
                            className="bg-muted border-border"
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name[0]}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição</Label>
                        <Input
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Breve descrição do fluxo"
                            className="bg-muted border-border"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Agente padrão</Label>
                        <Select value={agentId} onValueChange={setAgentId}>
                            <SelectTrigger className="bg-muted border-border">
                                <SelectValue placeholder="Selecionar agente..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Nenhum (selecionar ao executar)</SelectItem>
                                {agents.map((a) => (
                                    <SelectItem key={a.id} value={a.id}>
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Steps */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">
                        Passos do Fluxo ({steps.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {errors.steps && <p className="text-xs text-destructive">{errors.steps[0]}</p>}

                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="border border-border rounded-lg p-4 space-y-3 bg-muted/20"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-xs font-semibold text-primary">
                                        Passo {step.order}
                                    </span>
                                </div>
                                {steps.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                        onClick={() => removeStep(index)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Título do passo</Label>
                                <Input
                                    value={step.title}
                                    onChange={(e) => updateStep(index, "title", e.target.value)}
                                    placeholder="Ex: Gerar headlines"
                                    className="bg-muted border-border text-sm"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Prompt</Label>
                                <Textarea
                                    value={step.prompt}
                                    onChange={(e) => updateStep(index, "prompt", e.target.value)}
                                    placeholder={`Ex: Crie 10 headlines criativas para {{produto}}\n\nUse {{variavel}} para criar campos dinâmicos`}
                                    rows={4}
                                    className="bg-muted border-border resize-none text-sm font-mono"
                                />
                            </div>

                            {index > 0 && (
                                <p className="text-xs text-muted-foreground">
                                    A resposta do passo anterior estará disponível como contexto.
                                </p>
                            )}
                        </div>
                    ))}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addStep}
                        className="w-full"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar passo
                    </Button>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-3">
                <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {workflow ? "Salvar alterações" : "Criar fluxo"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/workflows")}
                    disabled={isPending}
                >
                    Cancelar
                </Button>
            </div>
        </form>
    )
}
