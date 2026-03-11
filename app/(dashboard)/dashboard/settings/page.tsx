import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default async function SettingsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) redirect("/login")

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h2 className="text-xl font-bold tracking-tight">Configurações</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Gerencie sua conta e preferências
                </p>
            </div>

            {/* Profile */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Perfil</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Nome</span>
                        <span className="text-sm font-medium">{session.user.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Email</span>
                        <span className="text-sm font-medium">{session.user.email}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Plano</span>
                        <Badge variant="default">Pro</Badge>
                    </div>
                </CardContent>
            </Card>

            {/* Integrations */}
            <Card className="bg-card border border-border">
                <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-semibold">Integrações</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium">n8n Webhook</p>
                            <p className="text-xs text-muted-foreground">Backend de IA via webhook</p>
                        </div>
                        <Badge variant="outline" className="text-green-500 border-green-500/30">
                            Conectado
                        </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium">OpenRouter</p>
                            <p className="text-xs text-muted-foreground">Provedor de modelos de IA</p>
                        </div>
                        <Badge variant="outline" className="text-green-500 border-green-500/30">
                            Conectado
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
