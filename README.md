# Puneeth s gowda — 3D Cosmic Video Editor Portfolio

An interactive 3D particle portfolio website for freelance video editor **Puneeth s gowda**, featuring a real-time 3D particle rocket centerpiece, deep-space parallax starfield, outlined cosmic typography, and 3D tilt project cards.

---

## ✨ Highlights & Interactive Features

- **Interactive 3D Particle Rocket (`js/particle-rocket.js`)**:
  - Built from scratch on HTML5 Canvas with zero external library dependencies.
  - Volumetric 3D particle rocket composed of golden-amber fuselage particles, electric-blue swept fins, an icy-white & blue cockpit porthole, and a live animated thruster exhaust plume.
  - **Mouse Orbit & Magnetic Repulsion**: Moving your cursor tilts the 3D rocket in depth and gently parts nearby particles with spring-back physics.
  - **Warp Boost Mode**: Click the rocket, the glowing orbital dot beside **CRAFT**, or **Ignite Boost** to fire a thruster surge and streak the starfield at warp speed.
  - **Corner 3D HUD Controls**: Toggle motion pause, trigger warp boost, or reset camera orbit from the bottom-left widget.
  - **Accessible by Default**: Automatically respects `prefers-reduced-motion`.
- **3D Tilt Selected Work Contact Sheet**:
  - Category filters (`All Cuts`, `Short-Form & Reels`, `Vlogs & YouTube`, `Events & Highlights`).
  - Perspective 3D tilt cards with cursor spotlight glow, muted hover video previews, live scroll timecode readout, and an accessible video lightbox modal.
- **Services, First Collaborations, About & Contact**:
  - Editing specialties (`Short-Form`, `Creator Clips`, `Vlogs`, `Event Highlights`).
  - Introductory **First Collaborations** launch offer with transparent terms.
  - Editorial portrait (`assets/portrait.jpg`), NLE tool stack, and 3-step workflow.
  - One-click **Copy Email** (`puneethsgowda17@gmail.com`), social links, and interactive project inquiry form.

---

## 📁 File Structure

```text
Puneeth-002/
├── index.html                  # Main portfolio page
├── README.md                   # Documentation & customization guide
├── .gitignore                  # Standard OS & editor exclusions
├── css/
│   └── style.css               # Deep-space cosmic styles, outlined typography & 3D card effects
├── js/
│   ├── particle-rocket.js      # 3D particle rocket, thruster exhaust & starfield engine
│   └── main.js                 # 3D card tilt, HUD controls, filters, modal & contact actions
└── assets/
    ├── portrait.jpg            # Puneeth's portrait photo
    ├── favicon.svg             # Custom favicon
    ├── placeholder-reel.svg
    ├── placeholder-social.svg
    ├── placeholder-travel.svg
    ├── placeholder-vlog.svg
    ├── placeholder-event.svg
    └── placeholder-talking-head.svg
```

---

## 🚀 Local Preview

Open `index.html` directly in Chrome, Edge, or Firefox — or serve locally with Python:

```powershell
python -m http.server 8080
```

Then visit `http://127.0.0.1:8080`.
