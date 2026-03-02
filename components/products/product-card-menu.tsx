"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MoreVertical, Pencil, Copy, Trash2, Loader2 } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { deleteProduct, duplicateProduct } from "@/app/actions/products"

interface ProductCardMenuProps {
    id: string
    name: string
}

export function ProductCardMenu({ id, name }: ProductCardMenuProps) {
    const router = useRouter()
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [duplicating, setDuplicating] = useState(false)

    async function handleDelete() {
        setDeleting(true)
        await deleteProduct(id)
    }

    async function handleDuplicate() {
        setDuplicating(true)
        await duplicateProduct(id)
        setDuplicating(false)
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={(e) => e.preventDefault()}
                    >
                        {duplicating
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : <MoreVertical className="h-4 w-4" />
                        }
                        <span className="sr-only">Opções</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 bg-popover border-border">
                    <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={(e) => {
                            e.preventDefault()
                            router.push(`/dashboard/products/${id}`)
                        }}
                    >
                        <Pencil className="mr-2 h-3.5 w-3.5" />
                        Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={(e) => {
                            e.preventDefault()
                            handleDuplicate()
                        }}
                    >
                        <Copy className="mr-2 h-3.5 w-3.5" />
                        Duplicar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                        onClick={(e) => {
                            e.preventDefault()
                            setDeleteOpen(true)
                        }}
                    >
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Excluir
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir produto</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja excluir <strong>{name}</strong>? Toda a base de conhecimento
                            associada também será excluída. Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={deleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Excluir"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
