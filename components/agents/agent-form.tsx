"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, ChevronDown, ChevronUp, User2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createAgent, updateAgent } from "@/app/actions/agents"

interface Product {
    id: string
    name: string
    description: string | null
}

interface DnaOption {
    id: string
    name: string
}

interface Agent {
    id: string
    name: string
    description: string | null
    avatar: string | null
    systemPrompt: string
    tone: string
    model: string
    temperature: number
    maxTokens: number
    products: { productId: string }[]
    personalidadeId: string | null
    publicoId: string | null
}

interface AgentFormProps {
    agent?: Agent
    products: Product[]
    personalidades: DnaOption[]
    publicos: DnaOption[]
}

const TONES = [
    { value: "professional", label: "Profissional" },
    { value: "friendly", label: "Amigável" },
    { value: "casual", label: "Casual" },
    { value: "formal", label: "Formal" },
    { value: "energetic", label: "Energético" },
]

import { MODEL_PROVIDERS, DEFAULT_MODEL } from "@/lib/models"

export function AgentForm({ agent, products, personalidades, publicos }: AgentFormProps) {
    const router = useRouter()
    const formRef = useRef<HTMLFormElement>(null)
    const [isPending, startTransition] = useTransition()
    const [errors, setErrors] = useState<Record<string, string[]>>({})
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [temperature, setTemperature] = useState(agent?.temperature ?? 0.7)

    const selectedProductIds = agent?.products.map((p) => p.productId) ?? []
    const [checkedProducts, setCheckedProducts] = useState<string[]>(selectedProductIds)

    const [personalidadeId, setPersonalidadeId] = useState(agent?.personalidadeId ?? "none")
    const [publicoId, setPublicoId] = useState(agent?.publicoId ?? "none")

    function toggleProduct(id: string) {
        setCheckedProducts((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
        )
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setErrors({})

        const form = e.currentTarget
        const formData = new FormData(form)

        // Inject checked products
        formData.delete("productIds")
        checkedProducts.forEach((id) => formData.append("productIds", id))

        // Temperature is controlled separately
        formData.set("temperature", String(temperature))

        // DNA selects (controlled) — "none" means no selection
        formData.set("personalidadeId", personalidadeId === "none" ? "" : personalidadeId)
        formData.set("publicoId", publicoId === "none" ? "" : publicoId)

        startTransition(async () => {
            const result = agent
                ? await updateAgent(agent.id, formData)
                : await createAgent(formData)

            if (result?.error) {
                setErrors(result.error as Record<string, string[]>)
            }
        })
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            {/* Básico */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Informações básicas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome do agente *</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="Ex: Sofia — Agente de Vendas"
                            defaultValue={agent?.name}
                            required
                            className="bg-muted border-border"
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name[0]}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição</Label>
                        <Input
                            id="description"
                            name="description"
                            placeholder="Breve descrição do agente"
                            defaultValue={agent?.description ?? ""}
                            className="bg-muted border-border"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="tone">Tom de voz</Label>
                        <Select name="tone" defaultValue={agent?.tone ?? "professional"}>
                            <SelectTrigger className="bg-muted border-border">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {TONES.map((t) => (
                                    <SelectItem key={t.value} value={t.value}>
                                        {t.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* System Prompt */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Personalidade (System Prompt)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <Label htmlFor="systemPrompt">
                        Instruções para o agente *
                    </Label>
                    <Textarea
                        id="systemPrompt"
                        name="systemPrompt"
                        placeholder={`Você é Sofia, uma especialista em vendas da Empresa X.\n\nSeu objetivo é ajudar clientes a encontrar o produto ideal...\n\nSempre seja educada, objetiva e foque em entender as necessidades do cliente antes de sugerir soluções.`}
                        defaultValue={agent?.systemPrompt}
                        required
                        rows={8}
                        className="bg-muted border-border resize-none font-mono text-xs leading-relaxed"
                    />
                    {errors.systemPrompt && (
                        <p className="text-xs text-destructive">{errors.systemPrompt[0]}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        Este texto define a personalidade, missão e limites do agente. Seja específico.
                    </p>
                </CardContent>
            </Card>

            {/* DNA do Agente */}
            {(personalidades.length > 0 || publicos.length > 0) && (
                <Card className="bg-card border border-border">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-sm font-semibold">DNA do Agente</CardTitle>
                        <CardDescription className="text-xs">
                            Vincule blocos de DNA para enriquecer o contexto do agente com personalidade e público definidos.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {personalidades.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-1.5">
                                    <User2 className="h-3.5 w-3.5 text-primary" />
                                    Personalidade DNA
                                </Label>
                                <Select value={personalidadeId} onValueChange={setPersonalidadeId}>
                                    <SelectTrigger className="bg-muted border-border">
                                        <SelectValue placeholder="Nenhuma personalidade" />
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
                            <div className="space-y-2">
                                <Label className="flex items-center gap-1.5">
                                    <Users className="h-3.5 w-3.5 text-primary" />
                                    Público DNA
                                </Label>
                                <Select value={publicoId} onValueChange={setPublicoId}>
                                    <SelectTrigger className="bg-muted border-border">
                                        <SelectValue placeholder="Nenhum público" />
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
                    </CardContent>
                </Card>
            )}

            {/* Produtos vinculados */}
            {products.length > 0 && (
                <Card className="bg-card border border-border">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-sm font-semibold">Produtos vinculados</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground mb-3">
                            O agente terá conhecimento sobre os produtos selecionados.
                        </p>
                        <div className="space-y-2">
                            {products.map((product) => (
                                <label
                                    key={product.id}
                                    className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/60 cursor-pointer transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        className="mt-0.5 accent-primary"
                                        checked={checkedProducts.includes(product.id)}
                                        onChange={() => toggleProduct(product.id)}
                                        readOnly
                                    />
                                    <div>
                                        <p className="text-sm font-medium text-foreground">{product.name}</p>
                                        {product.description && (
                                            <p className="text-xs text-muted-foreground mt-0.5">{product.description}</p>
                                        )}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Configurações avançadas */}
            <Card className="bg-card border border-border">
                <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="w-full flex items-center justify-between p-4 text-left"
                >
                    <span className="text-sm font-semibold">Configurações avançadas</span>
                    {showAdvanced
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    }
                </button>

                {showAdvanced && (
                    <CardContent className="space-y-4 pt-0">
                        <div className="space-y-2">
                            <Label htmlFor="model">Modelo de IA (OpenRouter)</Label>
                            <Select name="model" defaultValue={agent?.model ?? DEFAULT_MODEL}>
                                <SelectTrigger className="bg-muted border-border">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {MODEL_PROVIDERS.map((provider) => (
                                        <SelectGroup key={provider.key}>
                                            <SelectLabel>{provider.icon} {provider.label}</SelectLabel>
                                            {provider.models.map((m) => (
                                                <SelectItem key={m.id} value={m.id}>
                                                    {m.name}{m.tag ? ` — ${m.tag}` : ""}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="temperature">
                                    Temperatura: <span className="text-primary font-mono">{temperature.toFixed(1)}</span>
                                </Label>
                                <span className="text-xs text-muted-foreground">
                                    {temperature <= 0.3 ? "Focado" : temperature <= 0.6 ? "Equilibrado" : "Criativo"}
                                </span>
                            </div>
                            <input
                                type="range"
                                id="temperature"
                                min="0"
                                max="1"
                                step="0.1"
                                value={temperature}
                                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                                className="w-full accent-primary"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>0.0 — Determinístico</span>
                                <span>1.0 — Criativo</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="maxTokens">Máximo de tokens</Label>
                            <Input
                                id="maxTokens"
                                name="maxTokens"
                                type="number"
                                min="100"
                                max="8192"
                                defaultValue={agent?.maxTokens ?? 2048}
                                className="bg-muted border-border"
                            />
                            <p className="text-xs text-muted-foreground">
                                Limite de tokens por resposta (100 – 8192)
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="avatar">URL do avatar (opcional)</Label>
                            <Input
                                id="avatar"
                                name="avatar"
                                type="url"
                                placeholder="https://..."
                                defaultValue={agent?.avatar ?? ""}
                                className="bg-muted border-border"
                            />
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-3">
                <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {agent ? "Salvar alterações" : "Criar agente"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/agents")}
                    disabled={isPending}
                >
                    Cancelar
                </Button>
            </div>
        </form>
    )
}
