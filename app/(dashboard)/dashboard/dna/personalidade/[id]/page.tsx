import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { PersonalidadeForm } from "@/components/dna/personalidade-form"
import { DeleteDnaButton } from "@/components/dna/delete-dna-button"
import { Badge } from "@/components/ui/badge"
import { Bot } from "lucide-react"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function EditPersonalidadePage({ params }: PageProps) {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const dna = await prisma.personalidadeDna.findUnique({
        where: { id },
        include: {
            agents: { select: { id: true, name: true } },
        },
    })

    if (!dna || dna.userId !== session.user.id) notFound()

    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">{dna.name}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Editando DNA de Personalidade.
                    </p>
                </div>
                <DeleteDnaButton id={dna.id} name={dna.name} type="personalidade" />
            </div>

            {dna.agents.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Usado por:</span>
                    {dna.agents.map((agent) => (
                        <Badge key={agent.id} variant="secondary" className="text-xs flex items-center gap-1">
                            <Bot className="h-3 w-3" />
                            {agent.name}
                        </Badge>
                    ))}
                </div>
            )}

            <PersonalidadeForm dna={dna} />
        </div>
    )
}
