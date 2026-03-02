import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ProductForm } from "@/components/products/product-form"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export default async function NewProductPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <Link
                    href="/dashboard/products"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Voltar para produtos
                </Link>
                <h2 className="text-xl font-bold tracking-tight">Novo produto</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Adicione um produto à base de conhecimento dos seus agentes
                </p>
            </div>

            <ProductForm />
        </div>
    )
}
