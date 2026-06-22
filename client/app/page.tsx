"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, User as UserIcon, MessageSquare, Settings, LogOut, ChevronDown } from "lucide-react";
import { supabase } from "../lib/supabase";
import { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let rafId: number;
    let isFadingOut = false;

    const loop = () => {
      if (!video) return;
      const duration = video.duration;
      const currentTime = video.currentTime;

      if (duration > 0) {
        // Fade in: first 0.5s
        if (currentTime < 0.5) {
          video.style.opacity = (currentTime / 0.5).toString();
        }
        // Fade out: last 0.5s
        else if (currentTime > duration - 0.5 && !isFadingOut) {
          isFadingOut = true;
          video.style.opacity = ((duration - currentTime) / 0.5).toString();
        }
        // Middle: fully opaque
        else if (currentTime >= 0.5 && currentTime <= duration - 0.5) {
          video.style.opacity = "1";
          isFadingOut = false;
        } else if (isFadingOut) {
           video.style.opacity = ((duration - currentTime) / 0.5).toString();
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    const handlePlay = () => {
      rafId = requestAnimationFrame(loop);
    };

    const handleEnded = () => {
      video.style.opacity = "0";
      setTimeout(() => {
        video.currentTime = 0;
        video.play().catch(console.error);
      }, 100);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("ended", handleEnded);

    video.play().catch(console.error);

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setDropdownOpen(false);
  };

  const logos = ["Vortex", "Nimbus", "Prysma", "Cirrus", "Kynder", "Halcyn"];
  const marqueeItems = [...logos, ...logos];

  return (
    <main className="min-h-screen flex flex-col relative overflow-x-hidden bg-background">
      {/* Background Video */}
      <video
        ref={videoRef}
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_065045_c44942da-53c6-4804-b734-f9e07fc22e08.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        className="fixed inset-0 w-full h-full object-cover z-0"
        style={{ opacity: 0 }}
      />

      {/* Main Content Wrapper */}
      <div className="relative z-10 flex flex-col w-full">
        {/* Navbar */}
        <div className="w-full relative z-30 fixed top-0">
          <nav className="w-full py-6 px-8 flex flex-row items-center justify-between">
            {/* Left */}
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 bg-black/40 backdrop-blur shadow-[0_0_10px_rgba(255,255,255,0.1)]">
                <Bot className="text-white w-5 h-5" />
              </div>
              <div className="flex items-center font-heading font-bold text-2xl text-white tracking-tight">
                Aether AI
              </div>
            </Link>
            
            {/* Right */}
            <div className="flex items-center gap-6">
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 hover:bg-white/5 px-3 py-2 rounded-full transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
                      <UserIcon className="w-5 h-5 text-white/80" />
                    </div>
                    <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] py-2 z-50 flex flex-col overflow-hidden">
                      <div className="px-4 py-3 border-b border-white/10 mb-2">
                        <p className="text-xs font-bold text-white/50 uppercase tracking-[0.1em]">Signed In As</p>
                        <p className="text-sm font-medium text-white truncate mt-1">{user.email}</p>
                      </div>
                      
                      <button 
                        onClick={() => { setDropdownOpen(false); router.push('/chat'); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors text-left"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Chat Dashboard
                      </button>
                      
                      <button 
                        onClick={() => { setDropdownOpen(false); router.push('/settings'); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors text-left"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </button>

                      <div className="h-[1px] bg-white/10 my-2" />

                      <button 
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login">
                    <button className="text-white/80 hover:text-white transition-colors text-sm font-medium">
                      Sign In
                    </button>
                  </Link>
                  <Link href="/signup">
                    <button className="rounded-full px-6 py-2.5 bg-white text-black hover:bg-white/90 transition-colors text-sm font-semibold shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                      Sign Up
                    </button>
                  </Link>
                </>
              )}
            </div>
          </nav>
          {/* Divider */}
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>

        {/* 1. Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center relative overflow-visible px-4">
          {/* Blurred Overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[984px] h-[527px] opacity-70 bg-black blur-[100px] pointer-events-none -z-10 rounded-[100%]" />

          {/* Hero Content */}
          <div className="flex flex-col items-center text-center z-10 w-full max-w-5xl -mt-20">
            <h1 className="text-[clamp(80px,15vw,220px)] font-normal leading-[1.02] tracking-[-0.024em] font-heading whitespace-nowrap">
              <span className="text-foreground">Aether </span>
              <span 
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: "linear-gradient(to left, #6366f1, #a855f7, #fcd34d)" }}
              >
                AI
              </span>
            </h1>
            <p className="text-hero-sub text-xl leading-8 max-w-2xl mt-4 opacity-80 font-medium">
              The most advanced cognitive engine ever deployed.
            </p>
          </div>
        </section>

        {/* 2. Features Grid */}
        <section className="w-full py-32 px-8 relative flex flex-col items-center border-t border-white/5 bg-black/40 backdrop-blur-xl">
          <div className="max-w-6xl w-full">
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-16 text-center text-white">Unprecedented <span className="text-indigo-400">Capabilities</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Neural Processing", desc: "Process millions of parameters in real-time with zero latency.", icon: "🧠" },
                { title: "Adaptive Learning", desc: "Self-optimizing algorithms that evolve with your data scale.", icon: "⚡️" },
                { title: "Quantum Security", desc: "Military-grade encryption protecting every single inference.", icon: "🛡️" }
              ].map((feature, i) => (
                <div key={i} className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 hover:bg-white/[0.06] transition-colors group">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                  <p className="text-white/60 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Global Metrics */}
        <section className="w-full py-32 px-8 relative flex flex-col items-center border-t border-white/5 bg-background/60 backdrop-blur-2xl">
          <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
            {[
              { stat: "99.9%", label: "Uptime Guaranteed" },
              { stat: "50M+", label: "Inferences Per Second" },
              { stat: "<10ms", label: "Average Latency" }
            ].map((metric, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="text-6xl md:text-7xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 mb-4">
                  {metric.stat}
                </div>
                <p className="text-white/50 text-lg uppercase tracking-widest font-semibold">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Marquee Logos */}
        <section className="w-full py-24 overflow-hidden border-t border-white/5 bg-black/80 backdrop-blur-md">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-12 px-4 md:px-8">
            <p className="text-white/40 text-sm uppercase tracking-widest font-semibold text-center">
              Trusted by industry leaders
            </p>
            <div className="w-full overflow-hidden relative mask-image-linear">
              <div className="animate-marquee flex items-center gap-20 pr-20 w-max">
                {marqueeItems.map((logo, index) => (
                  <div key={index} className="flex items-center gap-4 opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0">
                    <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white text-xs font-bold border border-white/20">
                      {logo.charAt(0)}
                    </div>
                    <span className="text-2xl font-heading font-semibold text-white">{logo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Final CTA */}
        <section className="w-full py-40 px-8 relative flex flex-col items-center border-t border-white/5 bg-background/40 backdrop-blur-3xl">
          <div className="max-w-4xl w-full text-center relative z-10">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-indigo-500/20 blur-[120px] -z-10 rounded-full" />
            <h2 className="text-5xl md:text-7xl font-heading font-normal text-white mb-8">
              Experience the <span className="italic text-amber-300">future</span>.
            </h2>
            <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto">
              Join the waitlist today and get early access to the most powerful cognitive network ever built.
            </p>
            <Link href={user ? "/chat" : "/signup"}>
              <button className="rounded-full px-10 py-5 bg-white text-black hover:scale-105 active:scale-95 transition-all text-lg font-bold shadow-[0_0_40px_rgba(255,255,255,0.3)]">
                Start Building Now
              </button>
            </Link>
          </div>
        </section>
        
        {/* Simple Footer */}
        <footer className="w-full py-8 border-t border-white/10 bg-black text-center text-white/30 text-sm">
          © 2026 Aether AI Inc. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
