// app/page.tsx
// Landing page — Hero, Features, Pricing, Footer with rich animations and SEO

import Link from "next/link";
import {
  Video,
  Shield,
  Users,
  Monitor,
  MessageSquare,
  Zap,
  ArrowRight,
  Check,
  Globe,
  Lock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* ─── Navigation ─────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Video className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                MeetNow
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm text-zinc-400 hover:text-white transition-colors">
                Pricing
              </a>
              <a href="#security" className="text-sm text-zinc-400 hover:text-white transition-colors">
                Security
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" id="nav-login">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" id="nav-register">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section ───────────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Gradient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-sm text-zinc-400 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Now with real-time captions & screen sharing</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-fade-in">
            <span className="bg-gradient-to-r from-white via-white to-zinc-400 bg-clip-text text-transparent">
              Video meetings
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              made simple
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Connect with anyone, anywhere. Crystal-clear video, real-time chat,
            screen sharing, and enterprise-grade security — all in your browser.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <Link href="/register">
              <Button size="xl" className="group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 shadow-2xl shadow-blue-500/25 w-full sm:w-auto" id="hero-start">
                Start a meeting
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
              <input
                type="text"
                placeholder="Enter meeting code"
                className="bg-transparent text-white placeholder:text-zinc-500 outline-none w-48 text-sm"
                id="hero-code-input"
              />
              <Button variant="secondary" size="sm" id="hero-join">
                Join
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-12 mt-16 pt-8 border-t border-zinc-800/50 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            {[
              { value: "10M+", label: "Meetings hosted" },
              { value: "256-bit", label: "Encryption" },
              { value: "99.9%", label: "Uptime" },
              { value: "<100ms", label: "Latency" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mock meeting UI preview */}
        <div className="max-w-5xl mx-auto mt-20 relative animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="flex-1 text-center text-xs text-zinc-500">MeetNow — Team Standup</div>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3 aspect-video">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center relative overflow-hidden group"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xl font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                  <div className="absolute bottom-2 left-2 text-xs text-zinc-400 bg-black/50 px-2 py-1 rounded-md">
                    Participant {i}
                  </div>
                  {i === 1 && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  )}
                </div>
              ))}
            </div>
            {/* Controls bar preview */}
            <div className="flex items-center justify-center gap-3 px-4 py-3 border-t border-zinc-800/50">
              {[
                { icon: "🎤", active: true },
                { icon: "📹", active: true },
                { icon: "🖥️", active: false },
                { icon: "💬", active: false },
                { icon: "👥", active: false },
              ].map((btn, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm ${
                    btn.active ? "bg-zinc-700" : "bg-zinc-800"
                  }`}
                >
                  {btn.icon}
                </div>
              ))}
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-sm">
                📞
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Section ───────────────────────────────── */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need for{" "}
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                seamless meetings
              </span>
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              Built with cutting-edge technology, MeetNow delivers a premium video
              conferencing experience.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Video className="w-6 h-6" />,
                title: "HD Video & Audio",
                description: "Crystal-clear 1080p video with noise-cancelling audio. WebRTC-powered for ultra-low latency.",
                color: "from-blue-500 to-blue-700",
              },
              {
                icon: <Monitor className="w-6 h-6" />,
                title: "Screen Sharing",
                description: "Share your entire screen, a window, or a tab with a single click. Present with confidence.",
                color: "from-purple-500 to-purple-700",
              },
              {
                icon: <MessageSquare className="w-6 h-6" />,
                title: "Real-time Chat",
                description: "Send messages during your meeting. Chats are persisted so you never miss anything.",
                color: "from-emerald-500 to-emerald-700",
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: "Enterprise Security",
                description: "End-to-end encryption, JWT authentication, and meeting locks keep your calls private.",
                color: "from-red-500 to-red-700",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Up to 50 Participants",
                description: "Host large team meetings or intimate one-on-ones. Adaptive grid layout fits everyone.",
                color: "from-amber-500 to-amber-700",
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: "Instant Meetings",
                description: "No downloads, no installs. Generate a link and share. Join from any modern browser.",
                color: "from-cyan-500 to-cyan-700",
              },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="group relative p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900/80 transition-all duration-300 hover:border-zinc-700 hover:-translate-y-1"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Security Section ───────────────────────────────── */}
      <section id="security" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Security you can{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
                  trust
                </span>
              </h2>
              <p className="text-zinc-400 mb-8 leading-relaxed">
                Your meetings are protected with industry-standard security practices.
                We never compromise on privacy.
              </p>
              <div className="space-y-4">
                {[
                  { icon: <Lock className="w-5 h-5" />, text: "End-to-end WebRTC encryption" },
                  { icon: <Shield className="w-5 h-5" />, text: "JWT + HTTP-only cookie authentication" },
                  { icon: <Users className="w-5 h-5" />, text: "Host controls: mute, kick, lock meetings" },
                  { icon: <Globe className="w-5 h-5" />, text: "HTTPS everywhere with security headers" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-zinc-300">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      {item.icon}
                    </div>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">Meeting Protected</div>
                    <div className="text-xs text-emerald-500">All security checks passed</div>
                  </div>
                </div>
                <div className="space-y-3">
                  {["Encryption active", "Host verified", "Meeting locked", "Participants authenticated"].map((check, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-800/50 last:border-0">
                      <span className="text-sm text-zinc-400">{check}</span>
                      <Check className="w-4 h-4 text-emerald-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pricing Section ────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Simple,{" "}
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                transparent
              </span>{" "}
              pricing
            </h2>
            <p className="text-zinc-400">Start for free. Upgrade when you need more.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                description: "For individuals and small teams",
                features: [
                  "Up to 50 participants",
                  "45-minute meetings",
                  "Screen sharing",
                  "Real-time chat",
                  "Meeting recordings",
                ],
                cta: "Get Started",
                highlighted: false,
              },
              {
                name: "Pro",
                price: "$12",
                period: "/month",
                description: "For growing teams",
                features: [
                  "Everything in Free",
                  "Unlimited meeting duration",
                  "Cloud recordings",
                  "Custom backgrounds",
                  "Live captions",
                  "Analytics dashboard",
                  "Priority support",
                ],
                cta: "Start Free Trial",
                highlighted: true,
              },
              {
                name: "Enterprise",
                price: "Custom",
                period: "",
                description: "For large organizations",
                features: [
                  "Everything in Pro",
                  "500 participants",
                  "SSO integration",
                  "Admin controls",
                  "SLA guarantee",
                  "Dedicated support",
                ],
                cta: "Contact Sales",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 ${
                  plan.highlighted
                    ? "bg-gradient-to-b from-blue-600/10 to-zinc-900 border-2 border-blue-600/50 shadow-xl shadow-blue-500/10"
                    : "bg-zinc-900/50 border border-zinc-800"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-white mb-1">{plan.name}</h3>
                  <p className="text-sm text-zinc-500 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-zinc-500">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                      <Check className="w-4 h-4 text-blue-500 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/register">
                  <Button
                    className={`w-full ${
                      plan.highlighted
                        ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
                        : ""
                    }`}
                    variant={plan.highlighted ? "default" : "outline"}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to start meeting?
          </h2>
          <p className="text-zinc-400 mb-8">
            Join thousands of teams already using MeetNow for their daily video calls.
          </p>
          <Link href="/register">
            <Button size="xl" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 shadow-2xl shadow-blue-500/25" id="cta-start">
              Get Started for Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────── */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">MeetNow</span>
              </div>
              <p className="text-sm text-zinc-500">
                Secure, high-quality video conferencing for everyone.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "Security", "Changelog"],
              },
              {
                title: "Company",
                links: ["About", "Blog", "Careers", "Contact"],
              },
              {
                title: "Legal",
                links: ["Privacy", "Terms", "Cookie Policy"],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold text-white mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-zinc-500 hover:text-white transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-zinc-800/50 text-center text-sm text-zinc-600">
            © {new Date().getFullYear()} MeetNow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
