"use client";

import { Sparkles, Loader } from "lucide-react";
import { Button } from "./ui/button";
import { Breakdown } from "@/lib/types";
import { suggestInformativeStatusUpdate } from "@/ai/flows/suggest-informative-status-update";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { getBreakdownStatus } from "@/lib/utils";

interface SuggestUpdateButtonProps {
    breakdown: Breakdown;
}

export function SuggestUpdateButton({ breakdown }: SuggestUpdateButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    
    const handleClick = async () => {
        setIsLoading(true);
        try {
            const activityLogHistory = breakdown.activityLogs.map(log => `${log.timestamp.toISOString()}: ${log.logText}`).join('\n');
            const previousStatusUpdates = breakdown.statusHistory.map(s => `${s.timestamp.toISOString()}: ${s.status} - ${s.details || ''}`).join('\n');
            const currentStatus = getBreakdownStatus(breakdown);

            const result = await suggestInformativeStatusUpdate({
                activityLogHistory,
                previousStatusUpdates,
                currentStatus,
            });
            
            const textarea = document.getElementById('update-details') as HTMLTextAreaElement;
            if (textarea) {
                textarea.value = result.suggestedUpdate;
                // Manually trigger input event for react-hook-form if used
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
            }

        } catch (error) {
            console.error("Failed to suggest update:", error);
            toast({
                variant: "destructive",
                title: "Suggestion Failed",
                description: "Could not generate an update suggestion at this time.",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Button 
            size="icon" 
            variant="ghost" 
            className="absolute top-1/2 right-1 -translate-y-1/2 h-7 w-7"
            onClick={handleClick}
            disabled={isLoading}
            aria-label="Suggest update"
        >
            {isLoading ? <Loader className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
        </Button>
    )
}
