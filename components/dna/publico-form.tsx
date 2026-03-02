"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createPublicoDna, updatePublicoDna } from "@/app/actions/dna"

interface PublicoDna {
    id: string
    name: string
    idealClientProfile: string | null
    persuasivePremise: string | null
    testimonials: string | null
    keywords: string | null
}

interface PublicoFormProps {
    dna?: PublicoDna
}

export function PublicoForm({ dna }: PublicoFormProps) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        startTransition(async () => {
            if (dna) {
                await updatePublicoDna(dna.id, formData)
                router.refresh()
            } else {
                await createPublicoDna(formData)
            }
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Identificação</CardTitle>
                    <CardDescription>Nome para identificar este DNA de público.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome *</Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={dna?.name ?? ""}
                            placeholder="Ex: Empreendedores B2B, Gestores de Marketing..."
                            required
                            minLength={2}
                            className="bg-muted border-border"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Conteúdo do DNA</CardTitle>
                    <CardDescription>Preencha cada aba com as informações do público-alvo.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="idealClientProfile">
                        <TabsList className="w-full grid grid-cols-4 bg-muted">
                            <TabsTrigger value="idealClientProfile">Cliente Ideal</TabsTrigger>
                            <TabsTrigger value="persuasivePremise">Premissa</TabsTrigger>
                            <TabsTrigger value="testimonials">Depoimentos</TabsTrigger>
                            <TabsTrigger value="keywords">Palavras-chave</TabsTrigger>
                        </TabsList>

                        <TabsContent value="idealClientProfile" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="idealClientProfile">Perfil do Cliente Ideal</Label>
                                <Textarea
                                    id="idealClientProfile"
                                    name="idealClientProfile"
                                    defaultValue={dna?.idealClientProfile ?? ""}
                                    placeholder="Descreva quem é o cliente ideal: cargo, empresa, desafios, objetivos, comportamento de compra, dores..."
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="persuasivePremise" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="persuasivePremise">A Premissa Persuasiva</Label>
                                <Textarea
                                    id="persuasivePremise"
                                    name="persuasivePremise"
                                    defaultValue={dna?.persuasivePremise ?? ""}
                                    placeholder="A grande crença ou verdade que ressoa com este público. Ex: 'Todo empresário que não tem processos claros está perdendo dinheiro sem perceber.'"
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="testimonials" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="testimonials">Depoimentos</Label>
                                <Textarea
                                    id="testimonials"
                                    name="testimonials"
                                    defaultValue={dna?.testimonials ?? ""}
                                    placeholder="Cole depoimentos reais de clientes satisfeitos. Estes serão usados como prova social nas comunicações."
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="keywords" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="keywords">Palavras-chave</Label>
                                <Textarea
                                    id="keywords"
                                    name="keywords"
                                    defaultValue={dna?.keywords ?? ""}
                                    placeholder="Palavras e frases que ressoam com este público. Separe por ponto e vírgula. Ex: escala; resultado; ROI; eficiência; liderança..."
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
                <Button type="submit" disabled={isPending}>
                    {isPending
                        ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        : <Save className="h-4 w-4 mr-2" />
                    }
                    {dna ? "Salvar alterações" : "Criar Público"}
                </Button>
            </div>
        </form>
    )
}
