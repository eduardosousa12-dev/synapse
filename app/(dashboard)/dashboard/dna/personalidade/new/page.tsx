import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PersonalidadeForm } from "@/components/dna/personalidade-form"

export default async function NewPersonalidadePage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h2 className="text-xl font-bold tracking-tight">Nova Personalidade DNA</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Crie uma personalidade reutilizável para seus agentes de IA.
                </p>
            </div>
            <PersonalidadeForm />
        </div>
    )
}
