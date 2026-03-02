"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, ChevronDown, ChevronUp, Dna } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createProduct, updateProduct } from "@/app/actions/products"

interface Product {
    id: string
    name: string
    description: string | null
    price: number | null
    category: string | null
    benefits: string | null
    targetAudience: string | null
    objections: string | null
    keywords: string | null
    problem: string | null
    solution: string | null
    offer: string | null
}

interface ProductFormProps {
    product?: Product
}

export function ProductForm({ product }: ProductFormProps) {
    const router = useRouter()
    const formRef = useRef<HTMLFormElement>(null)
    const [isPending, startTransition] = useTransition()
    const [errors, setErrors] = useState<Record<string, string[]>>({})
    const [showSales, setShowSales] = useState(!!product?.benefits || !!product?.objections)
    const [showDna, setShowDna] = useState(!!product?.problem || !!product?.solution || !!product?.offer)

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setErrors({})

        const formData = new FormData(e.currentTarget)

        startTransition(async () => {
            const result = product
                ? await updateProduct(product.id, formData)
                : await createProduct(formData)

            if (result?.error) {
                setErrors(result.error as Record<string, string[]>)
            }
        })
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            {/* Informações básicas */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Informações básicas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome do produto *</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="Ex: Plano Profissional"
                            defaultValue={product?.name}
                            required
                            className="bg-muted border-border"
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name[0]}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição</Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Descreva o produto brevemente"
                            defaultValue={product?.description ?? ""}
                            rows={3}
                            className="bg-muted border-border resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="price">Preço (R$)</Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0,00"
                                defaultValue={product?.price ?? ""}
                                className="bg-muted border-border"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Categoria</Label>
                            <Input
                                id="category"
                                name="category"
                                placeholder="Ex: SaaS, Consultoria"
                                defaultValue={product?.category ?? ""}
                                className="bg-muted border-border"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="keywords">Palavras-chave</Label>
                        <Input
                            id="keywords"
                            name="keywords"
                            placeholder="Ex: automação, IA, vendas (separadas por vírgula)"
                            defaultValue={product?.keywords ?? ""}
                            className="bg-muted border-border"
                        />
                        <p className="text-xs text-muted-foreground">
                            Usadas para o agente identificar quando o produto é relevante
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Contexto de vendas — colapsável */}
            <Card className="bg-card border border-border">
                <button
                    type="button"
                    onClick={() => setShowSales(!showSales)}
                    className="w-full flex items-center justify-between p-4 text-left"
                >
                    <div>
                        <span className="text-sm font-semibold">Contexto de vendas</span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Benefícios, público-alvo e objeções para o agente usar
                        </p>
                    </div>
                    {showSales
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                    }
                </button>

                {showSales && (
                    <CardContent className="space-y-4 pt-0">
                        <div className="space-y-2">
                            <Label htmlFor="benefits">Benefícios principais</Label>
                            <Textarea
                                id="benefits"
                                name="benefits"
                                placeholder={"• Aumenta a produtividade em 40%\n• Integração com CRM\n• Suporte 24h"}
                                defaultValue={product?.benefits ?? ""}
                                rows={4}
                                className="bg-muted border-border resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="targetAudience">Público-alvo</Label>
                            <Textarea
                                id="targetAudience"
                                name="targetAudience"
                                placeholder="Ex: Empresas B2B com time de vendas de 5 a 50 pessoas..."
                                defaultValue={product?.targetAudience ?? ""}
                                rows={3}
                                className="bg-muted border-border resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="objections">Objeções comuns e respostas</Label>
                            <Textarea
                                id="objections"
                                name="objections"
                                placeholder={"Objeção: É caro.\nResposta: O ROI médio é de 3x em 90 dias...\n\nObjeção: Não tenho tempo para implementar.\nResposta: A implementação leva apenas 2 horas..."}
                                defaultValue={product?.objections ?? ""}
                                rows={5}
                                className="bg-muted border-border resize-none font-mono text-xs leading-relaxed"
                            />
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* DNA de Produto — colapsável */}
            <Card className="bg-card border border-border">
                <button
                    type="button"
                    onClick={() => setShowDna(!showDna)}
                    className="w-full flex items-center justify-between p-4 text-left"
                >
                    <div className="flex items-center gap-2">
                        <Dna className="h-4 w-4 text-primary" />
                        <div>
                            <span className="text-sm font-semibold">DNA de Produto</span>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                O Problema, A Solução e A Oferta para contextualizar o agente
                            </p>
                        </div>
                    </div>
                    {showDna
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                    }
                </button>

                {showDna && (
                    <CardContent className="pt-0">
                        <Tabs defaultValue="problem">
                            <TabsList className="w-full grid grid-cols-3 bg-muted">
                                <TabsTrigger value="problem">O Problema</TabsTrigger>
                                <TabsTrigger value="solution">A Solução</TabsTrigger>
                                <TabsTrigger value="offer">A Oferta</TabsTrigger>
                            </TabsList>

                            <TabsContent value="problem" className="mt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="problem">O Problema</Label>
                                    <Textarea
                                        id="problem"
                                        name="problem"
                                        defaultValue={product?.problem ?? ""}
                                        placeholder="Descreva o problema que seu produto resolve. Qual é a dor do cliente? Qual o custo de não resolver isso?"
                                        rows={7}
                                        className="bg-muted border-border resize-none"
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="solution" className="mt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="solution">A Solução</Label>
                                    <Textarea
                                        id="solution"
                                        name="solution"
                                        defaultValue={product?.solution ?? ""}
                                        placeholder="Como seu produto resolve o problema? O que o torna único? Qual a transformação que ele entrega?"
                                        rows={7}
                                        className="bg-muted border-border resize-none"
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="offer" className="mt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="offer">A Oferta</Label>
                                    <Textarea
                                        id="offer"
                                        name="offer"
                                        defaultValue={product?.offer ?? ""}
                                        placeholder="Descreva a oferta completa: o que está incluído, bônus, garantias, condições especiais, urgência..."
                                        rows={7}
                                        className="bg-muted border-border resize-none"
                                    />
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                )}
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-3">
                <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {product ? "Salvar alterações" : "Criar produto"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/products")}
                    disabled={isPending}
                >
                    Cancelar
                </Button>
            </div>
        </form>
    )
}
