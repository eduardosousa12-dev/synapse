import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { User2, Users, Plus, ArrowRight } from "lucide-react"

export default async function DnaOverviewPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const [personalidadeCount, publicoCount] = await Promise.all([
        prisma.personalidadeDna.count({ where: { userId: session.user.id } }),
        prisma.publicoDna.count({ where: { userId: session.user.id } }),
    ])

    const sections = [
        {
            icon: User2,
            title: "Personalidade DNA",
            description: "Biografia, voz da marca, credenciais e palavras proibidas. Define como o agente fala e se apresenta.",
            count: personalidadeCount,
            noun: "personalidade",
            href: "/dashboard/dna/personalidade",
            newHref: "/dashboard/dna/personalidade/new",
            newLabel: "Nova Personalidade",
        },
        {
            icon: Users,
            title: "Público DNA",
            description: "Perfil do cliente ideal, premissa persuasiva, depoimentos e palavras-chave que ressoam com a audiência.",
            count: publicoCount,
            noun: "público",
            href: "/dashboard/dna/publico",
            newHref: "/dashboard/dna/publico/new",
            newLabel: "Novo Público",
        },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold tracking-tight">DNAs</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Blocos de construção reutilizáveis que definem personalidade e público para seus agentes de IA.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sections.map((section) => {
                    const Icon = section.icon
                    return (
                        <Card key={section.href} className="bg-card border border-border">
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                            <Icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-base">{section.title}</CardTitle>
                                            <p className="text-2xl font-bold text-foreground mt-0.5">
                                                {section.count}
                                                <span className="text-sm font-normal text-muted-foreground ml-1.5">
                                                    {section.noun}{section.count !== 1 ? "s" : ""}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <CardDescription className="mt-2 text-xs leading-relaxed">
                                    {section.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-0 flex items-center gap-2">
                                <Button asChild variant="outline" size="sm" className="flex-1">
                                    <Link href={section.href} className="flex items-center justify-center gap-1.5">
                                        Gerenciar
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </Button>
                                <Button asChild size="sm" className="flex-1">
                                    <Link href={section.newHref} className="flex items-center justify-center gap-1.5">
                                        <Plus className="h-3.5 w-3.5" />
                                        {section.newLabel}
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            <Card className="bg-card border border-border border-dashed">
                <CardContent className="py-6 text-center">
                    <p className="text-sm text-muted-foreground">
                        Os DNAs criados aqui ficam disponíveis para seleção ao criar ou editar um Agente.
                        Cada agente pode ter uma Personalidade e um Público associados.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
