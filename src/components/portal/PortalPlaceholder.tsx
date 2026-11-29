import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rocket, Construction } from "lucide-react";

interface PortalPlaceholderProps {
  title: string;
}

export function PortalPlaceholder({ title }: PortalPlaceholderProps) {
  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden bg-primary text-primary-foreground border-0 ring-0 py-0">
        <motion.div
          className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-[80px] pointer-events-none"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <CardContent className="relative z-10 p-6 lg:p-8 max-w-2xl">
          <Badge variant="secondary" className="bg-white/15 text-primary-foreground border-white/15 mb-3">
            <Rocket className="size-3" />
            New Feature
          </Badge>
          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight mb-2">
            {title}
          </h1>
          <p className="text-primary-foreground/80 text-sm leading-relaxed">
            We're currently finalizing the {title} module to provide you with a clean,
            unified educational management experience.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-12 flex flex-col items-center justify-center text-center">
          <div className="size-16 rounded-xl bg-muted flex items-center justify-center mb-4">
            <Construction className="size-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-1.5">Module Initializing</h3>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            Connect with the school administration if you need immediate information regarding {title.toLowerCase()}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
