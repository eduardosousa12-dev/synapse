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
import { createPersonalidadeDna, updatePersonalidadeDna } from "@/app/actions/dna"

interface PersonalidadeDna {
    id: string
    name: string
    bio: string | null
    brandVoice: string | null
    credentials: string | null
    forbiddenWords: string | null
}

interface PersonalidadeFormProps {
    dna?: PersonalidadeDna
}

export function PersonalidadeForm({ dna }: PersonalidadeFormProps) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        startTransition(async () => {
            if (dna) {
                await updatePersonalidadeDna(dna.id, formData)
                router.refresh()
            } else {
                await createPersonalidadeDna(formData)
            }
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Identificação</CardTitle>
                    <CardDescription>Nome para identificar este DNA de personalidade.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome *</Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={dna?.name ?? ""}
                            placeholder="Ex: Personalidade Formal, Dr. Eduardo..."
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
                    <CardDescription>Preencha cada aba com as informações de personalidade.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="bio">
                        <TabsList className="w-full grid grid-cols-4 bg-muted">
                            <TabsTrigger value="bio">Biografia</TabsTrigger>
                            <TabsTrigger value="brandVoice">Voz da Marca</TabsTrigger>
                            <TabsTrigger value="credentials">Credenciais</TabsTrigger>
                            <TabsTrigger value="forbiddenWords">Proibidas</TabsTrigger>
                        </TabsList>

                        <TabsContent value="bio" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="bio">Biografia do Autor / Empresa</Label>
                                <Textarea
                                    id="bio"
                                    name="bio"
                                    defaultValue={dna?.bio ?? ""}
                                    placeholder="Escreva a história, trajetória e contexto da marca ou persona. Quem é? O que faz? Por que é relevante?"
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="brandVoice" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="brandVoice">Voz do Autor / Marca</Label>
                                <Textarea
                                    id="brandVoice"
                                    name="brandVoice"
                                    defaultValue={dna?.brandVoice ?? ""}
                                    placeholder="Descreva o tom, estilo e forma de comunicação. Ex: direto ao ponto, usa metáforas, inclui humor leve, sempre empático..."
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="credentials" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="credentials">Credenciais, Provas e Evidências</Label>
                                <Textarea
                                    id="credentials"
                                    name="credentials"
                                    defaultValue={dna?.credentials ?? ""}
                                    placeholder="Certificações, cases de sucesso, números comprovados, prêmios, depoimentos relevantes..."
                                    rows={8}
                                    className="bg-muted border-border resize-none"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="forbiddenWords" className="mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="forbiddenWords">Palavras e Frases Proibidas</Label>
                                <Textarea
                                    id="forbiddenWords"
                                    name="forbiddenWords"
                                    defaultValue={dna?.forbiddenWords ?? ""}
                                    placeholder="Liste palavras ou expressões que NUNCA devem ser usadas. Separe por ponto e vírgula. Ex: barato; fácil; prometo; garantido..."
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
                    {dna ? "Salvar alterações" : "Criar Personalidade"}
                </Button>
            </div>
        </form>
    )
}
