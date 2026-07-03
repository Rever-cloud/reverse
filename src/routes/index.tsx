import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Sparkles, Zap, Shield, Cpu, Brain, Code2 } from "lucide-react";

export const Route = createFileRoute("/")({ component: Landing });

const features = [
  { icon: Brain, title: "Advanced Reasoning", desc: "State-of-the-art models tuned for accuracy and depth." },
  { icon: Zap, title: "Streaming Responses", desc: "Token-by-token replies with zero perceived latency." },
  { icon: Shield, title: "Private & Secure", desc: "All API keys stay server-side. RLS on every table." },
  { icon: Code2, title: "Built for Developers", desc: "Markdown, syntax highlighting, export & share." },
  { icon: Cpu, title: "Multi-Model", desc: "Route between models with automatic key rotation." },
  { icon: Sparkles, title: "Workspace", desc: "Projects, saved prompts, files and conversation memory." },
];

const faqs = [
  { q: "What is Reverse AI?", a: "A premium AI assistant by UNRULYREVERSE built for coding, writing, research and creative work." },
  { q: "Are my API keys exposed?", a: "No. Every provider request runs through /api/chat on the server. Keys never reach the browser." },
  { q: "Can I self-host?", a: "Yes. The app is a portable TanStack Start project — deploy to Railway, Vercel, Fly, or any Node host." },
  { q: "Which models are supported?", a: "Any OpenAI-compatible endpoint via the ATOMESUS gateway. Configure DEFAULT_MODEL in your env." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Nav */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-5">
        <Link to="/" className="flex items-center gap-3">
          <Logo size={40} />
          <div className="leading-tight">
            <div className="font-bold tracking-wide">Reverse AI</div>
            <div className="text-[10px] uppercase text-muted-foreground tracking-[0.2em]">UNRULYREVERSE</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
          <a href="#contact" className="hover:text-foreground">Contact</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login"><Button variant="ghost" size="sm">Login</Button></Link>
          <Link to="/signup"><Button size="sm" className="bg-primary hover:bg-primary/90">Sign Up</Button></Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-cyber-grid opacity-40 pointer-events-none" />
        <div className="absolute inset-0 bg-radial-glow pointer-events-none" />
        {/* floating particles */}
        {Array.from({ length: 24 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-primary/70 shadow-[0_0_10px_var(--crimson-glow)]"
            initial={{ x: `${(i * 37) % 100}%`, y: `${(i * 53) % 100}%`, opacity: 0.2 }}
            animate={{ y: ["0%", "-20%", "0%"], opacity: [0.2, 0.9, 0.2] }}
            transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: i * 0.15 }}
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
          />
        ))}

        <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-20 pb-28">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs text-primary">
              <Sparkles className="h-3 w-3" /> New — Reverse AI v1
            </span>
            <h1 className="mt-6 text-5xl md:text-7xl font-black tracking-tight text-glow">
              Experience the Future of<br />
              <span className="bg-gradient-to-r from-primary via-red-400 to-primary bg-clip-text text-transparent">
                Artificial Intelligence
              </span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              Reverse AI is a premium assistant engineered by UNRULYREVERSE — streaming, secure, and built to think alongside you.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/chat">
                <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-[0_0_30px_-6px_var(--crimson-glow)]">
                  Start Chatting
                </Button>
              </Link>
              <Link to="/signup"><Button size="lg" variant="outline">Sign Up</Button></Link>
              <Link to="/login"><Button size="lg" variant="ghost">Login</Button></Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">Built for people who ship</h2>
        <p className="text-center text-muted-foreground mb-12">A complete AI workspace — not just a chat box.</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="glass p-6 hover:border-primary/40 transition-colors">
              <Icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Simple pricing</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { name: "Free", price: "$0", features: ["Basic chat", "50 messages / day", "Community support"] },
            { name: "Pro", price: "$19", features: ["Unlimited chat", "All models", "Priority support"], highlight: true },
            { name: "Enterprise", price: "Custom", features: ["SSO", "Dedicated infra", "SLA"] },
          ].map((t) => (
            <Card key={t.name} className={`glass p-8 ${t.highlight ? "border-primary/60 shadow-[0_0_40px_-10px_var(--crimson-glow)]" : ""}`}>
              <div className="text-sm uppercase tracking-widest text-muted-foreground">{t.name}</div>
              <div className="mt-3 text-4xl font-bold">{t.price}<span className="text-sm text-muted-foreground">/mo</span></div>
              <ul className="mt-6 space-y-2 text-sm">
                {t.features.map((f) => <li key={f}>• {f}</li>)}
              </ul>
              <Button className="w-full mt-8" variant={t.highlight ? "default" : "outline"}>Get started</Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Loved by builders</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[1,2,3].map((i) => (
            <Card key={i} className="glass p-6">
              <p className="text-sm italic text-muted-foreground">"Reverse AI feels like it was tuned specifically for the way I think."</p>
              <div className="mt-4 text-sm font-semibold">— Early user #{i}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10">Frequently asked</h2>
        <Accordion type="single" collapsible className="glass rounded-xl px-4">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`f-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Contact / Footer */}
      <footer id="contact" className="border-t border-border/60 mt-10">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <Logo size={28} />
            <div>© {new Date().getFullYear()} UNRULYREVERSE — Reverse AI</div>
          </div>
          <div className="flex items-center gap-6">
            <a href="mailto:contact@unrulyreverse.ai" className="hover:text-foreground">contact@unrulyreverse.ai</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
