import { Link, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import {
  MessageSquarePlus, MessageSquare, FolderKanban, Files,
  Cpu, History, Settings, User as UserIcon, LogOut, LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "New Chat", icon: MessageSquarePlus },
  { to: "/history", label: "History", icon: History },
  { to: "/workspace", label: "Workspace", icon: FolderKanban },
  { to: "/files", label: "Files", icon: Files },
  { to: "/models", label: "Models", icon: Cpu },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/profile", label: "Profile", icon: UserIcon },
];

export function AppSidebar() {
  const router = useRouter();
  const path = router.state.location.pathname;

  const signOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/" });
  };

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar/80 backdrop-blur-xl">
      <Link to="/dashboard" className="flex items-center gap-3 px-5 py-5 border-b border-border/60">
        <Logo size={36} />
        <div className="leading-tight">
          <div className="font-bold tracking-wide">Reverse AI</div>
          <div className="text-[10px] uppercase text-muted-foreground tracking-widest">UNRULYREVERSE</div>
        </div>
      </Link>
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = path === to || path.startsWith(to + "/");
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                "hover:bg-sidebar-accent/60",
                active && "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_0_var(--crimson)]",
              )}
            >
              <Icon className={cn("h-4 w-4", active && "text-primary")} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border/60">
        <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </div>
    </aside>
  );
}
