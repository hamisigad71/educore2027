import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Rocket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface FeatureHeaderProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  badge?: string;
  className?: string;
  actions?: React.ReactNode;
}

export function FeatureHeader({
  title,
  description,
  icon,
  badge = "New Feature",
  className,
  actions
}: FeatureHeaderProps) {
  return (
    <Card className={cn("relative overflow-hidden bg-primary text-primary-foreground border-0 ring-0 py-0 mb-6", className)}>
      <motion.div
        className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-[80px] pointer-events-none"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-white/10 blur-[60px] pointer-events-none"
        animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <CardContent className="relative z-10 p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl text-center md:text-left flex items-start gap-5">
          {icon && (
            <div className="hidden lg:flex size-14 rounded-xl bg-white/15 backdrop-blur-md items-center justify-center shrink-0 border border-white/20">
              {icon}
            </div>
          )}
          <div>
            <Badge variant="secondary" className="bg-white/15 text-primary-foreground border-white/15 mb-3">
              <Rocket className="size-3" />
              {badge}
            </Badge>
            <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight mb-2">
              {title}
            </h1>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
            {actions}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
