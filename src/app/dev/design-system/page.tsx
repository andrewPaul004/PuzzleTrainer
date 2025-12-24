"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] p-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-[var(--color-text)]">
            PuzzleTrainer Design System
          </h1>
          <p className="text-[var(--color-text-muted)]">
            Complete design token reference and component showcase
          </p>
        </div>

        {/* Color Tokens */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            Color Palette
          </h2>

          <div className="space-y-6">
            {/* Primary Colors */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-3">
                Primary - Energetic Purple
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <ColorSwatch
                  name="Primary"
                  variable="--color-primary"
                  value="#8b5cf6"
                  hex="#8b5cf6"
                />
                <ColorSwatch
                  name="Primary Light"
                  variable="--color-primary-light"
                  value="#a78bfa"
                  hex="#a78bfa"
                />
                <ColorSwatch
                  name="Primary Muted"
                  variable="--color-primary-muted"
                  value="rgba(139,92,246,0.15)"
                  hex="rgba(139,92,246,0.15)"
                />
              </div>
            </div>

            {/* Semantic Colors */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-3">
                Semantic Colors
              </h3>
              <div className="grid grid-cols-4 gap-4">
                <ColorSwatch
                  name="Success"
                  variable="--color-success"
                  value="#059669"
                  hex="#059669"
                />
                <ColorSwatch
                  name="Error"
                  variable="--color-error"
                  value="#f43f5e"
                  hex="#f43f5e"
                />
                <ColorSwatch
                  name="Warning"
                  variable="--color-warning"
                  value="#fbbf24"
                  hex="#fbbf24"
                />
                <ColorSwatch
                  name="Info"
                  variable="--color-info"
                  value="#a78bfa"
                  hex="#a78bfa"
                />
              </div>
            </div>

            {/* Neutral Palette */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-3">
                Dark Mode Neutrals
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <ColorSwatch
                  name="Background"
                  variable="--color-bg"
                  value="#0c0a1d"
                  hex="#0c0a1d"
                />
                <ColorSwatch
                  name="Card"
                  variable="--color-card"
                  value="#1a1333"
                  hex="#1a1333"
                />
                <ColorSwatch
                  name="Border"
                  variable="--color-border"
                  value="#2e2550"
                  hex="#2e2550"
                />
                <ColorSwatch
                  name="Muted"
                  variable="--color-muted"
                  value="#4c4270"
                  hex="#4c4270"
                />
                <ColorSwatch
                  name="Text"
                  variable="--color-text"
                  value="#f5f3ff"
                  hex="#f5f3ff"
                />
                <ColorSwatch
                  name="Text Muted"
                  variable="--color-text-muted"
                  value="#a5a0c0"
                  hex="#a5a0c0"
                />
              </div>
            </div>

            {/* Gradients */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-3">
                Gradients
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <GradientSwatch
                  name="Primary"
                  variable="--gradient-primary"
                  value="linear-gradient(135deg, #8b5cf6, #3b82f6)"
                />
                <GradientSwatch
                  name="XP Bar"
                  variable="--gradient-xp-bar"
                  value="linear-gradient(90deg, #8b5cf6, #3b82f6)"
                />
                <GradientSwatch
                  name="Achievement"
                  variable="--gradient-achievement"
                  value="linear-gradient(135deg, #8b5cf6, #ec4899)"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Typography */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            Typography
          </h2>
          <div className="space-y-6 bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)]">
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                H1 - Inter 24px / 700
              </p>
              <h1 className="text-[1.5rem] font-bold text-[var(--color-text)]">
                The quick brown fox jumps over the lazy dog
              </h1>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                H2 - Inter 20px / 600
              </p>
              <h2 className="text-[1.25rem] font-semibold text-[var(--color-text)]">
                The quick brown fox jumps over the lazy dog
              </h2>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                H3 - Inter 16px / 600
              </p>
              <h3 className="text-[1rem] font-semibold text-[var(--color-text)]">
                The quick brown fox jumps over the lazy dog
              </h3>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                Body - Inter 14px / 400
              </p>
              <p className="text-[0.875rem] text-[var(--color-text)]">
                The quick brown fox jumps over the lazy dog. This is standard body text used throughout the application for general content and descriptions.
              </p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                Small/Labels - Inter 12px / 500
              </p>
              <p className="text-[0.75rem] font-medium text-[var(--color-text)]">
                The quick brown fox jumps over the lazy dog
              </p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] mb-2">
                Monospace (Timers) - JetBrains Mono 1.1rem / 500
              </p>
              <p className="font-mono text-[1.1rem] font-medium text-[var(--color-text)]">
                00:45.23
              </p>
            </div>
          </div>
        </section>

        {/* Spacing Tokens */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            Spacing System
          </h2>
          <div className="space-y-4 bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)]">
            <SpacingExample name="xs" value="0.25rem (4px)" />
            <SpacingExample name="sm" value="0.5rem (8px)" />
            <SpacingExample name="md" value="1rem (16px)" />
            <SpacingExample name="lg" value="1.5rem (24px)" />
            <SpacingExample name="xl" value="2rem (32px)" />
            <SpacingExample name="2xl" value="3rem (48px)" />
          </div>
        </section>

        {/* Border Radius */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            Border Radius
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <RadiusExample name="sm" value="4px" radius="4px" />
            <RadiusExample name="md" value="8px" radius="8px" />
            <RadiusExample name="lg" value="12px" radius="12px" />
            <RadiusExample name="full" value="9999px" radius="9999px" />
          </div>
        </section>

        {/* Transitions */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            Transitions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <TransitionExample name="fast" value="150ms ease" duration="150ms" />
            <TransitionExample name="normal" value="200ms ease" duration="200ms" />
          </div>
        </section>

        {/* shadcn/ui Components */}
        <section>
          <h2 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
            shadcn/ui Components
          </h2>
          <div className="space-y-6">
            {/* Buttons */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-4">
                Buttons
              </h3>
              <div className="flex flex-wrap gap-4">
                <Button>Primary Button</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>
            </div>

            {/* Card */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-4">
                Card
              </h3>
              <Card className="max-w-md">
                <CardHeader>
                  <CardTitle>Training Session</CardTitle>
                  <CardDescription>
                    Pattern Recognition - Fragment Matching
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Complete exercises to improve your chess pattern recognition skills.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Progress */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-4">
                Progress Bar
              </h3>
              <div className="space-y-4 max-w-md">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[var(--color-text-muted)]">XP Progress</span>
                    <span className="text-[var(--color-text)]">75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[var(--color-text-muted)]">Session Complete</span>
                    <span className="text-[var(--color-text)]">40%</span>
                  </div>
                  <Progress value={40} className="h-2" />
                </div>
              </div>
            </div>

            {/* Input */}
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text)] mb-4">
                Input
              </h3>
              <div className="max-w-md space-y-4">
                <Input placeholder="Enter your username" />
                <Input type="email" placeholder="Email address" />
                <Input type="password" placeholder="Password" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ColorSwatch({ name, variable, value, hex }: { name: string; variable: string; value: string; hex: string }) {
  return (
    <div className="space-y-2">
      <div
        className="h-24 rounded-lg border border-[var(--color-border)]"
        style={{ backgroundColor: hex }}
      />
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-text)]">{name}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono">{variable}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono">{value}</p>
      </div>
    </div>
  );
}

function GradientSwatch({ name, variable, value }: { name: string; variable: string; value: string }) {
  return (
    <div className="space-y-2">
      <div
        className="h-24 rounded-lg border border-[var(--color-border)]"
        style={{ background: value }}
      />
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-text)]">{name}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono">{variable}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono break-all">{value}</p>
      </div>
    </div>
  );
}

function SpacingExample({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-32">
        <p className="text-sm font-medium text-[var(--color-text)]">--space-{name}</p>
        <p className="text-xs text-[var(--color-text-muted)]">{value}</p>
      </div>
      <div
        className="h-8 bg-[var(--color-primary)] rounded"
        style={{ width: `var(--space-${name})` }}
      />
    </div>
  );
}

function RadiusExample({ name, value, radius }: { name: string; value: string; radius: string }) {
  return (
    <div className="space-y-2">
      <div
        className="h-24 bg-[var(--color-primary)] border border-[var(--color-border)]"
        style={{ borderRadius: radius }}
      />
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-text)]">--radius-{name}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono">{value}</p>
      </div>
    </div>
  );
}

function TransitionExample({ name, value, duration }: { name: string; value: string; duration: string }) {
  return (
    <div className="space-y-3 bg-[var(--color-card)] p-4 rounded-lg border border-[var(--color-border)]">
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-text)]">--transition-{name}</p>
        <p className="text-xs text-[var(--color-text-muted)] font-mono">{value}</p>
      </div>
      <div className="h-12 bg-[var(--color-muted)] rounded relative overflow-hidden group">
        <div
          className="absolute inset-0 bg-[var(--color-primary)] w-0 group-hover:w-full"
          style={{ transition: `width ${duration} ease` }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-[var(--color-text)]">
          Hover to see transition
        </div>
      </div>
    </div>
  );
}
