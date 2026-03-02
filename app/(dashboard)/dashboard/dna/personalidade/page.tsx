import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, User2, Bot } from "lucide-react"
import { DeleteDnaButton } from "@/components/dna/delete-dna-button"

export default async function PersonalidadeListPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const dnas = await prisma.personalidadeDna.findMany({
        where: { userId: session.user.id },
        orderBy: { updatedAt: "desc" },
        include: {
            _count: { select: { agents: true } },
        },
    })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Personalidade DNA</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Biografia, voz da marca, credenciais e palavras proibidas.
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/dna/personalidade/new">
                        <Plus className="h-4 w-4 mr-2" />
                        Nova Personalidade
                    </Link>
                </Button>
            </div>

            {dnas.length === 0 && (
                <Card className="bg-card border border-border">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <User2 className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">Nenhuma personalidade criada</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Crie uma personalidade com a voz e identidade da marca para usar nos seus agentes.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/dna/personalidade/new">
                                <Plus className="h-4 w-4 mr-2" />
                                Nova Personalidade
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {dnas.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dnas.map((dna) => (
                        <Card
                            key={dna.id}
                            className="relative bg-card border border-border hover:border-primary/30 transition-colors overflow-hidden"
                        >
                            <Link href={`/dashboard/dna/personalidade/${dna.id}`} className="absolute inset-0 z-0" />
                            <CardContent className="relative z-10 pt-5 pb-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                            <User2 className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-foreground truncate">{dna.name}</p>
                                        </div>
                                    </div>
                                    <div className="relative z-20 shrink-0">
                                        <DeleteDnaButton id={dna.id} name={dna.name} type="personalidade" />
                                    </div>
                                </div>

                                <div className="space-y-1.5 text-xs text-muted-foreground">
                                    {dna.bio && (
                                        <p className="truncate">{dna.bio}</p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-border">
                                    <Badge variant="secondary" className="text-xs flex items-center gap-1">
                                        <Bot className="h-3 w-3" />
                                        {dna._count.agents} agente{dna._count.agents !== 1 ? "s" : ""}
                                    </Badge>
                                    <Button asChild variant="outline" size="sm" className="ml-auto relative z-20 text-xs h-7">
                                        <Link href={`/dashboard/dna/personalidade/${dna.id}`}>Editar</Link>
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
