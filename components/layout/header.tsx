"use client"

import { usePathname } from "next/navigation"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Menu } from "lucide-react"
import { AppSidebar } from "./sidebar"
import { useState } from "react"

const routeLabels: Record<string, string> = {
    dashboard: "Dashboard",
    agents: "Agentes",
    products: "Produtos",
    chat: "Chat",
    settings: "Configurações",
    new: "Novo",
    dna: "DNAs",
    personalidade: "Personalidade",
    publico: "Público",
    edit: "Editar",
    workflows: "Fluxos",
    run: "Executar",
}

function useBreadcrumbs() {
    const pathname = usePathname()
    const segments = pathname.split("/").filter(Boolean)

    const crumbs = segments.map((seg, i) => {
        const href = "/" + segments.slice(0, i + 1).join("/")
        const label = routeLabels[seg] ?? seg
        const isLast = i === segments.length - 1
        return { href, label, isLast }
    })

    return crumbs
}

export function Header() {
    const [open, setOpen] = useState(false)
    const crumbs = useBreadcrumbs()

    return (
        <header className="sticky top-0 z-50 flex h-14 w-full items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Abrir menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0 border-r border-border bg-background">
                    <AppSidebar />
                </SheetContent>
            </Sheet>

            <Breadcrumb>
                <BreadcrumbList>
                    {crumbs.map((crumb, i) => (
                        <span key={crumb.href} className="flex items-center gap-1.5">
                            {i > 0 && <BreadcrumbSeparator />}
                            <BreadcrumbItem>
                                {crumb.isLast ? (
                                    <BreadcrumbPage className="text-foreground font-medium">
                                        {crumb.label}
                                    </BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink
                                        href={crumb.href}
                                        className="text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {crumb.label}
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                        </span>
                    ))}
                </BreadcrumbList>
            </Breadcrumb>
        </header>
    )
}
