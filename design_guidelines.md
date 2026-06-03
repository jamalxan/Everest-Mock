{
  "project": {
    "name": "EVEREST MOCK",
    "tagline": "Climb to your peak",
    "style_keywords": [
      "premium",
      "dark-led alpine",
      "summit metaphor",
      "asymmetry + overlap",
      "3D parallax layers",
      "twinkling stars",
      "aurora mesh blobs",
      "floating cards",
      "CD IELTS-like density"
    ]
  },
  "brand_attributes": {
    "tone": ["trustworthy", "aspirational", "elite", "disciplined", "warm-coach"],
    "visual_metaphor": {
      "journey": "Base camp → Ridge → Summit",
      "mapping": {
        "landing": "Summit invitation",
        "wizard": "Route planning",
        "dashboard": "Base camp status board",
        "test": "Climb mode (focus)",
        "results": "Summit report"
      }
    }
  },
  "design_tokens": {
    "colors": {
      "fixed_palette_do_not_change": {
        "navy_900": "#06101F",
        "navy_800": "#0B1F3A",
        "navy_700": "#122D51",
        "blue_500": "#2663CA",
        "ice_100": "#F3F8FF",
        "ice_200": "#E1ECFB",
        "white": "#FFFFFF",
        "gold": "#F4BC3B",
        "gold_600": "#D99A1E",
        "emerald": "#1DB879",
        "slate_500": "#637185",
        "rose": "#F43F5E"
      },
      "semantic": {
        "bg": "navy_900",
        "bg_elevated": "navy_800",
        "surface": "navy_700",
        "surface_light": "ice_200",
        "text_primary_on_dark": "white",
        "text_secondary_on_dark": "slate_500",
        "text_primary_on_light": "navy_900",
        "text_secondary_on_light": "slate_500",
        "link": "blue_500",
        "cta": "gold",
        "cta_hover": "gold_600",
        "success": "emerald",
        "danger": "rose",
        "focus_ring": "blue_500"
      },
      "allowed_gradients_decorative_only": {
        "aurora_mesh": "radial-gradient(600px 400px at 20% 10%, rgba(38,99,202,0.35), transparent 60%), radial-gradient(500px 380px at 80% 20%, rgba(244,188,59,0.22), transparent 55%), radial-gradient(520px 420px at 60% 80%, rgba(29,184,121,0.18), transparent 60%)",
        "summit_sun": "linear-gradient(180deg, #F4BC3B 0%, #D99A1E 100%)",
        "ice_sheen": "linear-gradient(135deg, rgba(243,248,255,0.9) 0%, rgba(225,236,251,0.75) 55%, rgba(243,248,255,0.9) 100%)"
      }
    },
    "typography": {
      "fonts": {
        "display": "Archivo Black",
        "body": "Inter"
      },
      "letter_spacing": {
        "display": "-0.02em",
        "display_tight": "-0.03em"
      },
      "line_height": {
        "display": "1.05",
        "body": "1.55"
      },
      "scale_tailwind": {
        "h1": "text-4xl sm:text-5xl lg:text-6xl",
        "h2": "text-base md:text-lg",
        "body": "text-sm md:text-base",
        "small": "text-xs"
      }
    },
    "radius": {
      "card": "18px",
      "card_lg": "28px",
      "button": "12px",
      "pill": "999px"
    },
    "shadows": {
      "elev_1": "0 10px 30px -14px rgba(11,31,58,.35)",
      "elev_2": "0 24px 60px -12px rgba(11,31,58,.32)",
      "lift_hover": "0 28px 70px -18px rgba(11,31,58,.42)"
    },
    "spacing": {
      "container": "max-w-6xl",
      "gutter": "px-4 sm:px-6 lg:px-8",
      "section_py": "py-14 sm:py-18 lg:py-24",
      "card_gap": "gap-4 sm:gap-6",
      "stack_gap": "space-y-4 sm:space-y-6"
    },
    "grid": {
      "landing": "12-col desktop, 6-col tablet, 4-col mobile",
      "dashboard": "sidebar (desktop) → top nav (mobile)"
    }
  },
  "global_css_setup": {
    "files_to_edit": ["/app/frontend/src/index.css", "/app/frontend/src/App.css"],
    "index_css_instructions": [
      "Replace default system font stack with Inter for body and Archivo Black for headings via CSS variables.",
      "Override shadcn tokens in :root and .dark to match the provided palette (navy-led).",
      "Add utility classes for alpine background: stars layer, aurora mesh overlay, subtle noise.",
      "Do NOT add .App { text-align:center } anywhere."
    ],
    "css_variables_block": {
      "note": "Use HSL tokens for shadcn compatibility but derive from fixed hex palette. Keep both hex custom props and shadcn HSL props.",
      "add_to_index_css": "@layer base {\n  :root {\n    --ev-navy-900: 6 68% 7%; /* #06101F */\n    --ev-navy-800: 214 69% 14%; /* #0B1F3A */\n    --ev-navy-700: 216 63% 20%; /* #122D51 */\n    --ev-blue-500: 219 68% 47%; /* #2663CA */\n    --ev-ice-100: 214 100% 98%; /* #F3F8FF */\n    --ev-ice-200: 214 86% 93%; /* #E1ECFB */\n    --ev-gold: 42 89% 59%; /* #F4BC3B */\n    --ev-gold-600: 40 76% 49%; /* #D99A1E */\n    --ev-emerald: 154 73% 41%; /* #1DB879 */\n    --ev-slate-500: 214 14% 46%; /* #637185 */\n    --ev-rose: 351 89% 60%; /* #F43F5E */\n\n    --background: var(--ev-navy-900);\n    --foreground: 0 0% 100%;\n    --card: var(--ev-navy-800);\n    --card-foreground: 0 0% 100%;\n    --popover: var(--ev-navy-800);\n    --popover-foreground: 0 0% 100%;\n    --primary: var(--ev-gold);\n    --primary-foreground: var(--ev-navy-900);\n    --secondary: var(--ev-navy-700);\n    --secondary-foreground: 0 0% 100%;\n    --muted: var(--ev-navy-700);\n    --muted-foreground: var(--ev-slate-500);\n    --accent: var(--ev-blue-500);\n    --accent-foreground: 0 0% 100%;\n    --destructive: var(--ev-rose);\n    --destructive-foreground: 0 0% 100%;\n    --border: 216 45% 26%;\n    --input: 216 45% 26%;\n    --ring: var(--ev-blue-500);\n    --radius: 12px;\n\n    --ev-card-radius: 18px;\n    --ev-card-radius-lg: 28px;\n    --ev-shadow-1: 0 10px 30px -14px rgba(11,31,58,.35);\n    --ev-shadow-2: 0 24px 60px -12px rgba(11,31,58,.32);\n    --ev-shadow-hover: 0 28px 70px -18px rgba(11,31,58,.42);\n  }\n\n  .theme-ice {\n    --background: var(--ev-ice-100);\n    --foreground: var(--ev-navy-900);\n    --card: var(--ev-ice-200);\n    --card-foreground: var(--ev-navy-900);\n    --popover: var(--ev-ice-200);\n    --popover-foreground: var(--ev-navy-900);\n    --secondary: var(--ev-ice-200);\n    --secondary-foreground: var(--ev-navy-900);\n    --muted: var(--ev-ice-200);\n    --muted-foreground: var(--ev-slate-500);\n    --border: 214 55% 86%;\n    --input: 214 55% 86%;\n    --ring: var(--ev-blue-500);\n  }\n\n  body {\n    font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;\n  }\n\n  h1, h2, h3, .font-display {\n    font-family: \"Archivo Black\", Inter, system-ui, sans-serif;\n    letter-spacing: -0.02em;\n    line-height: 1.05;\n  }\n}\n\n@layer utilities {\n  .ev-noise {\n    background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"160\" height=\"160\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.8\" numOctaves=\"3\" stitchTiles=\"stitch\"/></filter><rect width=\"160\" height=\"160\" filter=\"url(%23n)\" opacity=\"0.18\"/></svg>');\n    background-size: 160px 160px;\n    mix-blend-mode: overlay;\n    pointer-events: none;\n  }\n\n  .ev-aurora {\n    background: radial-gradient(600px 400px at 20% 10%, rgba(38,99,202,0.35), transparent 60%),\n      radial-gradient(500px 380px at 80% 20%, rgba(244,188,59,0.22), transparent 55%),\n      radial-gradient(520px 420px at 60% 80%, rgba(29,184,121,0.18), transparent 60%);\n  }\n\n  .ev-stars {\n    background-image: radial-gradient(circle at 20% 30%, rgba(255,255,255,0.9) 0 1px, transparent 2px),\n      radial-gradient(circle at 70% 20%, rgba(255,255,255,0.7) 0 1px, transparent 2px),\n      radial-gradient(circle at 40% 80%, rgba(255,255,255,0.6) 0 1px, transparent 2px),\n      radial-gradient(circle at 85% 70%, rgba(255,255,255,0.5) 0 1px, transparent 2px);\n    background-size: 520px 520px, 680px 680px, 760px 760px, 900px 900px;\n    opacity: 0.55;\n  }\n\n  @keyframes ev-float {\n    0%, 100% { transform: translate3d(0,0,0); }\n    50% { transform: translate3d(0,-10px,0); }\n  }\n\n  .ev-float {\n    animation: ev-float 6s ease-in-out infinite;\n    will-change: transform;\n  }\n\n  @media (prefers-reduced-motion: reduce) {\n    .ev-float { animation: none; }\n  }\n}\n"
    }
  },
  "component_inventory": {
    "shadcn_ui": {
      "paths": [
        "/app/frontend/src/components/ui/button.jsx",
        "/app/frontend/src/components/ui/card.jsx",
        "/app/frontend/src/components/ui/tabs.jsx",
        "/app/frontend/src/components/ui/progress.jsx",
        "/app/frontend/src/components/ui/input.jsx",
        "/app/frontend/src/components/ui/input-otp.jsx",
        "/app/frontend/src/components/ui/select.jsx",
        "/app/frontend/src/components/ui/calendar.jsx",
        "/app/frontend/src/components/ui/dialog.jsx",
        "/app/frontend/src/components/ui/sheet.jsx",
        "/app/frontend/src/components/ui/table.jsx",
        "/app/frontend/src/components/ui/tooltip.jsx",
        "/app/frontend/src/components/ui/sonner.jsx"
      ],
      "usage_notes": [
        "Prefer shadcn Select/Calendar/InputOTP instead of native elements.",
        "Use Sheet for mobile nav + test question navigator on mobile.",
        "Use Tabs for Listening/Reading/Writing/Speaking sections and for Admin section filters.",
        "Use Progress for band meters + wizard completion."
      ]
    },
    "custom_components_to_create": [
      {
        "name": "MountainScene",
        "purpose": "Reusable background: 3+ parallax mountain silhouette layers + stars + aurora blobs + noise.",
        "props": ["variant: 'hero'|'page'|'minimal'", "intensity (0-1)", "children overlay"],
        "implementation": {
          "approach": "CSS + mousemove parallax (requestAnimationFrame) + optional scroll parallax.",
          "layers": [
            "back: stars + aurora",
            "mid: mountain silhouette SVG layer",
            "front: snow peaks triangles + fog gradient"
          ],
          "perf": "transform: translate3d only; no layout thrash; throttle pointer events via rAF",
          "reduced_motion": "disable pointer parallax + floating; keep static background"
        }
      },
      {
        "name": "Reveal",
        "purpose": "Scroll-triggered fade/slide/stagger wrapper using IntersectionObserver.",
        "props": ["delay", "y", "once"],
        "notes": "Use opacity + translateY only; no transition:all."
      },
      {
        "name": "LanguageToggle",
        "purpose": "UZ/RU/EN segmented control.",
        "use": "shadcn ToggleGroup or Tabs; store in context + localStorage.",
        "testid": "language-toggle"
      },
      {
        "name": "SummitProgressCard",
        "purpose": "Hero floating card showing band journey 5.5→7.5 and big target band.",
        "micro": "count-up band number; progress fill; subtle float"
      },
      {
        "name": "PriceCard",
        "purpose": "Offline/Online pricing cards with gold accent and hover lift.",
        "micro": "hover: translateY(-6px) + shadow hover; CTA brighten"
      },
      {
        "name": "WizardStepper",
        "purpose": "Offline registration 4-step wizard with sticky order summary.",
        "use": "shadcn Tabs or custom stepper + Progress"
      },
      {
        "name": "BandMeter",
        "purpose": "Result page: section band meters + overall band count-up.",
        "use": "shadcn Progress + custom tick marks"
      },
      {
        "name": "TestShell",
        "purpose": "CD IELTS-like interface: timer, section tabs, question nav dots, split panes.",
        "use": "shadcn Resizable for Reading split; ScrollArea for question list"
      }
    ]
  },
  "layout_blueprints": {
    "navbar": {
      "structure": "Left: EVEREST MOCK logo + tagline; Center (desktop): nav links; Right: LanguageToggle + Login CTA",
      "behavior": [
        "Blur-on-scroll: add bg with opacity + backdrop-blur when scrollY>8",
        "Mobile: hamburger opens Sheet with nav + language toggle"
      ],
      "tailwind": "sticky top-0 z-50 border-b border-white/10 bg-[rgba(6,16,31,0.35)] backdrop-blur supports-[backdrop-filter]:bg-[rgba(6,16,31,0.25)]"
    },
    "landing": {
      "hero": {
        "layout": "Asymmetric split: left text stack (7 cols), right floating SummitProgressCard (5 cols) overlapping mountain ridge.",
        "background": "MountainScene variant='hero' with stars + aurora + 3 mountain layers.",
        "cta": "Primary gold button + secondary ghost (blue outline).",
        "trust_row": "Brand proof chips (24k students, 25+ locations, 11× 9.0)"
      },
      "mock_type_cards": "Two large cards: OFFLINE (navy/gold) and ONLINE (ice/blue) with diagonal overlap; each has price highlights and CTA.",
      "band_strip": "4 compact cards in a horizontal scroll on mobile; each shows section icon + duration + question count.",
      "why_everest": "Bento grid 2x2 with one tall feature card (asymmetry).",
      "testimonials": "Carousel (shadcn carousel) with subtle tilt hover.",
      "cta_band": "Short section with summit sun gradient accent (<=20% viewport) + big CTA.",
      "footer": "Dark navy with contact + socials + locations"
    },
    "offline_wizard": {
      "layout": "Desktop: left 8 cols form, right 4 cols sticky OrderSummary card. Mobile: summary collapsible at top.",
      "steps": ["Personal", "Session", "Tariff", "Confirm"],
      "components": ["Input", "Select", "Calendar", "RadioGroup", "Progress"],
      "success": "Confirm step shows animated check + confetti-like star sparkles (CSS)"
    },
    "online_mock": {
      "layout": "Hero-lite with MountainScene minimal; pricing table + advantage list; Free Trial highlighted.",
      "note": "Online prices must be separate and cheaper; do not mix with offline."
    },
    "auth": {
      "layout": "Split screen: left brand scene (MountainScene + proof), right auth card. Mobile stacks.",
      "otp": "Use shadcn InputOTP 6 digits; auto-advance; resend timer.",
      "telegram": "Secondary button with Telegram icon (lucide)"
    },
    "dashboard": {
      "layout": "Desktop: sidebar + main; Mobile: top nav + tabs.",
      "hero": "Greeting + 'Cho'qqiga yana X band qoldi' progress.",
      "stats": "4 StatCards with mini sparkline placeholder (optional recharts later).",
      "lists": "Available mocks + Recent results tables"
    },
    "test_interface": {
      "layout": "Top bar: timer + section tabs + submit; Main: resizable panes; Right: question nav dots; Bottom: next/prev.",
      "listening": "Audio player + questions; keep controls large.",
      "reading": "Resizable split: passage left, questions right.",
      "writing": "Textarea with word count + autosave indicator.",
      "speaking": "Record UI (mock) with waveform placeholder + timer.",
      "mobile": "Use Sheet for question nav; single column content"
    },
    "results": {
      "layout": "Overall band count-up + 4 section meters + feedback cards (strengths/improvements).",
      "micro": "Count-up on mount; meters animate fill; cards stagger reveal"
    },
    "admin": {
      "layout": "Table-based management with filters by section (Tabs) + Dialog for add/edit question.",
      "components": ["Table", "Dialog", "Tabs", "Select", "Textarea"]
    }
  },
  "motion_and_microinteractions": {
    "principles": [
      "60fps only: transform + opacity",
      "Use framer-motion for page/section entrance; IntersectionObserver for lightweight reveals",
      "Respect prefers-reduced-motion: disable parallax + floating + count-up"
    ],
    "specs": {
      "hover_lift": {
        "tailwind": "hover:-translate-y-1.5 hover:shadow-[var(--ev-shadow-hover)]",
        "transition": "transition-[box-shadow,background-color,border-color,opacity] duration-200"
      },
      "button_hover": {
        "primary": "bg gold; hover brighten + slight scale 0.99->1 (on press 0.97)",
        "press": "active:scale-[0.98]"
      },
      "reveal": {
        "from": "opacity-0 translate-y-4",
        "to": "opacity-100 translate-y-0",
        "duration": "500ms",
        "stagger": "80ms per child"
      },
      "stars": "CSS keyframes twinkle: opacity 0.35→0.75 random delays",
      "aurora": "slow background-position drift 18-26s"
    }
  },
  "accessibility": {
    "requirements": [
      "WCAG AA contrast: white text on navy; navy text on ice.",
      "Visible focus ring: ring-2 ring-[hsl(var(--ev-blue-500))] ring-offset-2 ring-offset-[hsl(var(--background))]",
      "Keyboard nav for Tabs/Select/Dialog/Sheet",
      "Reduced motion support"
    ],
    "aria": [
      "Language toggle uses aria-label per option",
      "Timer announces remaining time every 5 minutes (optional later)"
    ]
  },
  "testing_attributes": {
    "rule": "All interactive and key informational elements MUST include data-testid in kebab-case.",
    "examples": [
      "data-testid='navbar-login-button'",
      "data-testid='landing-offline-card-cta'",
      "data-testid='wizard-next-button'",
      "data-testid='otp-submit-button'",
      "data-testid='test-timer'",
      "data-testid='result-overall-band'",
      "data-testid='admin-add-question-button'"
    ]
  },
  "image_urls": {
    "hero_background_photo_optional": [
      {
        "url": "https://images.unsplash.com/photo-1522124624696-7ea32eb9592c?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
        "usage": "Optional subtle hero backdrop behind MountainScene (blurred + dark overlay)."
      }
    ],
    "results_or_testimonials": [
      {
        "url": "https://images.pexels.com/photos/9158761/pexels-photo-9158761.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "usage": "Testimonial/student story card image (crop to square; add dark overlay)."
      }
    ]
  },
  "libraries": {
    "already_installed": ["framer-motion", "lucide-react", "react-router-dom"],
    "optional_additions": [
      {
        "name": "react-countup",
        "why": "Band score count-up on results + hero.",
        "install": "npm i react-countup",
        "usage": "<CountUp end={7.5} decimals={1} duration={1.2} /> (disable when prefers-reduced-motion)"
      }
    ]
  },
  "instructions_to_main_agent": [
    "Create /app/frontend/src/styles/ev-tokens.css only if needed; otherwise keep tokens in index.css under @layer base.",
    "Remove CRA demo styles in App.css (logo spin etc) and replace with app-level layout helpers only.",
    "Implement MountainScene first; reuse on every page with variant prop.",
    "Use asymmetry: overlap cards, offset grids, diagonal separators; avoid perfectly centered hero blocks.",
    "Keep gradients decorative and limited to hero/CTA accents (<20% viewport).",
    "Use shadcn components for all inputs/menus/dialogs; no native dropdown/calendar.",
    "All buttons/inputs/links/tabs/toggles/timers/band numbers must include data-testid.",
    "All components in JS (not TSX). Named exports for components; pages default export."
  ],
  "appendix_general_ui_ux_design_guidelines": "<General UI UX Design Guidelines>\n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
