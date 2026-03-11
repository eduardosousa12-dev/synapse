"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import {
    LayoutDashboard,
    Bot,
    Package,
    MessageSquare,
    Settings,
    Brain,
    LogOut,
    ChevronUp,
    Dna,
    Workflow,
} from "lucide-react"
import { SidebarItem } from "./sidebar-item"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", exact: true },
    { icon: Bot, label: "Agentes", href: "/dashboard/agents" },
    { icon: Package, label: "Produtos", href: "/dashboard/products" },
    { icon: Dna, label: "DNAs", href: "/dashboard/dna" },
    { icon: Workflow, label: "Fluxos", href: "/dashboard/workflows" },
    { icon: MessageSquare, label: "Chat", href: "/dashboard/chat" },
]

export function AppSidebar() {
    const { data: session } = useSession()
    const user = session?.user
    const initials = user?.name
        ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
        : "U"

    return (
        <div className="flex h-full w-64 flex-col border-r border-border bg-background">
            {/* Logo */}
            <div className="flex h-14 items-center border-b border-border px-4">
                <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-foreground">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                        <Brain className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <span className="text-sm font-semibold tracking-tight">Synapse</span>
                </Link>
            </div>

            {/* Nav principal */}
            <div className="flex-1 overflow-auto py-3">
                <nav className="flex flex-col gap-1 px-3">
                    {navItems.map((item) => (
                        <SidebarItem
                            key={item.href}
                            icon={item.icon}
                            label={item.label}
                            href={item.href}
                            exact={item.exact}
                        />
                    ))}
                </nav>

                <Separator className="my-3 mx-3 w-auto bg-border" />

                <nav className="flex flex-col gap-1 px-3">
                    <SidebarItem
                        icon={Settings}
                        label="Configurações"
                        href="/dashboard/settings"
                    />
                </nav>
            </div>

            {/* User card */}
            <div className="border-t border-border p-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted">
                            <Avatar className="h-8 w-8 shrink-0">
                                <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
                                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 overflow-hidden">
                                <p className="truncate text-xs font-medium text-foreground">
                                    {user?.name ?? "Usuário"}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {user?.email ?? ""}
                                </p>
                            </div>
                            <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        side="top"
                        align="start"
                        className="w-56 bg-popover border-border"
                    >
                        <DropdownMenuItem
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sair
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    )
}
