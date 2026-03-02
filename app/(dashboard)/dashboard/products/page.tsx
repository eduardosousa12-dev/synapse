import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Package, Plus, BookOpen } from "lucide-react"
import { ProductCardMenu } from "@/components/products/product-card-menu"

export default async function ProductsPage() {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const products = await prisma.product.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            _count: { select: { knowledgeBase: true, agents: true } },
        },
    })

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Produtos</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Base de conhecimento para seus agentes
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/products/new">
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar Produto
                    </Link>
                </Button>
            </div>

            {/* Empty state */}
            {products.length === 0 && (
                <Card className="bg-card border border-border">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <Package className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">Nenhum produto ainda</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Adicione produtos para que seus agentes possam responder com informações precisas.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/products/new">
                                <Plus className="h-4 w-4 mr-2" />
                                Adicionar primeiro produto
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Products grid */}
            {products.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                        <Card
                            key={product.id}
                            className="relative bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer overflow-hidden"
                        >
                            <Link
                                href={`/dashboard/products/${product.id}`}
                                className="absolute inset-0 z-0"
                                aria-label={`Editar ${product.name}`}
                            />

                            <CardContent className="relative z-10 pt-5 pb-4 space-y-3">
                                {/* Header */}
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                        <Package className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-foreground text-sm truncate">
                                            {product.name}
                                        </p>
                                        {product.category && (
                                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                                {product.category}
                                            </p>
                                        )}
                                    </div>
                                    <div className="relative z-20">
                                        <ProductCardMenu id={product.id} name={product.name} />
                                    </div>
                                </div>

                                {/* Description */}
                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                    {product.description ?? "Sem descrição definida."}
                                </p>

                                {/* Tags row */}
                                <div className="flex items-center gap-2 flex-wrap">
                                    {product.price != null && (
                                        <Badge variant="outline" className="text-xs px-1.5">
                                            {product.price.toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL",
                                            })}
                                        </Badge>
                                    )}
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <BookOpen className="h-3 w-3" />
                                        {product._count.knowledgeBase} entrada{product._count.knowledgeBase !== 1 ? "s" : ""}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        · {product._count.agents} agente{product._count.agents !== 1 ? "s" : ""}
                                    </span>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center gap-2 pt-2 border-t border-border">
                                    <Button asChild variant="outline" size="sm" className="flex-1 relative z-20 text-xs">
                                        <Link href={`/dashboard/products/${product.id}`}>
                                            Editar
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" size="sm" className="flex-1 relative z-20 text-xs">
                                        <Link href={`/dashboard/products/${product.id}?tab=knowledge`}>
                                            <BookOpen className="h-3.5 w-3.5 mr-1" />
                                            Base
                                        </Link>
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
