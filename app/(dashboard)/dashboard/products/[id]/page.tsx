import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductForm } from "@/components/products/product-form"
import { KnowledgeEditor } from "@/components/products/knowledge-editor"
import { ProductCardMenu } from "@/components/products/product-card-menu"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

interface PageProps {
    params: Promise<{ id: string }>
    searchParams: Promise<{ tab?: string }>
}

export default async function EditProductPage({ params, searchParams }: PageProps) {
    const { id } = await params
    const { tab } = await searchParams
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) redirect("/login")

    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            knowledgeBase: {
                orderBy: { createdAt: "asc" },
            },
        },
    })

    if (!product || product.userId !== session.user.id) notFound()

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
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight">{product.name}</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            {product.category ?? "Produto"} · {product.knowledgeBase.length} entrada{product.knowledgeBase.length !== 1 ? "s" : ""} na base
                        </p>
                    </div>
                    <ProductCardMenu id={product.id} name={product.name} />
                </div>
            </div>

            <Tabs defaultValue={tab === "knowledge" ? "knowledge" : "data"}>
                <TabsList className="bg-muted border border-border">
                    <TabsTrigger value="data" className="data-[state=active]:bg-background data-[state=active]:text-foreground">
                        Dados do produto
                    </TabsTrigger>
                    <TabsTrigger value="knowledge" className="data-[state=active]:bg-background data-[state=active]:text-foreground">
                        Base de conhecimento
                        {product.knowledgeBase.length > 0 && (
                            <span className="ml-1.5 text-xs bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">
                                {product.knowledgeBase.length}
                            </span>
                        )}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="data" className="mt-6">
                    <ProductForm product={product} />
                </TabsContent>

                <TabsContent value="knowledge" className="mt-6">
                    <KnowledgeEditor
                        productId={product.id}
                        entries={product.knowledgeBase}
                    />

                    {/* Danger zone */}
                    <div className="border border-destructive/30 rounded-lg p-4 space-y-3 mt-8">
                        <h3 className="text-sm font-semibold text-destructive">Zona de perigo</h3>
                        <p className="text-xs text-muted-foreground">
                            Excluir este produto apagará permanentemente toda a base de conhecimento associada.
                        </p>
                        <ProductCardMenu id={product.id} name={product.name} />
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
