"use client"

import { useState } from "react"
import { ChevronDown, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { MODEL_PROVIDERS, getModelById, getProviderIcon } from "@/lib/models"

interface ModelSelectorProps {
    value: string
    onChange: (modelId: string) => void
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
    const [open, setOpen] = useState(false)
    const current = getModelById(value)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                    <span>{current ? `${getProviderIcon(current.provider)} ${current.name}` : value}</span>
                    <ChevronDown className="h-3 w-3" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                side="top"
                className="w-64 p-0 max-h-80 overflow-y-auto"
            >
                {MODEL_PROVIDERS.map((provider) => (
                    <div key={provider.key}>
                        <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50 sticky top-0">
                            {provider.icon} {provider.label}
                        </div>
                        {provider.models.map((model) => (
                            <button
                                key={model.id}
                                type="button"
                                onClick={() => {
                                    onChange(model.id)
                                    setOpen(false)
                                }}
                                className={cn(
                                    "w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-muted transition-colors text-left",
                                    value === model.id && "bg-primary/5 text-primary"
                                )}
                            >
                                <div>
                                    <span>{model.name}</span>
                                    {model.tag && (
                                        <span className="ml-1.5 text-xs text-muted-foreground">
                                            {model.tag}
                                        </span>
                                    )}
                                </div>
                                {value === model.id && (
                                    <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                                )}
                            </button>
                        ))}
                    </div>
                ))}
            </PopoverContent>
        </Popover>
    )
}
