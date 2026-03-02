import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PublicoForm } from "@/components/dna/publico-form"

export default async function NewPublicoPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h2 className="text-xl font-bold tracking-tight">Novo Público DNA</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Crie um perfil de público-alvo reutilizável para seus agentes.
                </p>
            </div>
            <PublicoForm />
        </div>
    )
}
