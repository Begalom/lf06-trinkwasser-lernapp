# 💧 LF06 Trinkwasser – Lern-App

Eine interaktive Lern-App für **Lernfeld 06 – Trinkwasserversorgungs- und
Wasserentsorgungsanlagen planen** (Technischer Systemplaner SHK, BS 13 Hamburg).

Lerne und teste die kompletten Prüfungsinhalte: 13 Themen, **181 Karteikarten**
und **146 Prüfungsfragen** – mit Karteikarten (Spaced Repetition), Themenquiz,
Prüfungssimulation und Fortschritts-Tracking. Alles läuft im Browser, ohne
Installation und auch offline; dein Fortschritt wird lokal gespeichert.

## 🌐 Live (zum Teilen)

👉 **https://begalom.github.io/lf06-trinkwasser-lernapp/**

Einfach den Link öffnen – kein Download, keine Anmeldung. Funktioniert am Handy
und am PC.

## 📚 So lernst du damit

1. **Übersicht** – Starte auf der Startseite. Du siehst deinen Gesamtfortschritt,
   alle 13 Themen und deinen Lernstreak. Über **„Weiterlernen“** springst du
   direkt zu deinem schwächsten Thema.
2. **Lernen** – Öffne ein Thema und lies im Tab **Lernen** den Lernzettel
   (Definitionen, Tabellen, grüne *Merke*-Kästen). Verschaffe dir erst den
   Überblick.
3. **Karteikarten** – Im Tab **Karteikarten** drehst du jede Karte um
   (Tippen / Leertaste) und bewertest dich ehrlich: **„Gewusst“** oder
   **„Nochmal“**. Das System (Leitner, Box 1–5) zeigt dir schwierige Karten
   automatisch häufiger.
4. **Quiz** – Im Tab **Quiz** testest du dich: Multiple-Choice mit sofortigem
   Feedback und Erklärung, dazu offene Fragen zum Selbst­einschätzen.
5. **Prüfungssimulation** – Wenn du dich sicher fühlst: 22 gemischte Fragen aus
   allen Themen, mit Timer und ohne Zwischenfeedback – am Ende bekommst du deine
   Auswertung samt Fehler­besprechung.
6. **Fortschritt** – Behalte deine Lernkurve, die Beherrschung pro Thema und
   freigeschaltete Abzeichen im Blick.

**Tipp:** Tastatur in Karteikarten/Quiz – `Leertaste` = umdrehen, `←/→` =
blättern, `1` = Nochmal, `2` = Gewusst. Über die Suche (`⌘K` / `Strg+K`) findest
du jeden Begriff. Oben rechts kannst du auf **Dark Mode** umschalten.

## 💻 Lokal entwickeln

Voraussetzung: Node 18+ (entwickelt mit Node 24).

```bash
npm install      # Abhängigkeiten installieren
npm run dev      # Entwicklungsserver → http://localhost:5173
```

Weitere Skripte:

```bash
npm run build    # Type-Check (strict) + Produktions-Build nach dist/
npm run preview  # Produktions-Build lokal ansehen
npm run lint     # oxlint
```

### Deployment

Jeder Push auf `main` baut die App automatisch und veröffentlicht sie über
**GitHub Actions** auf **GitHub Pages** (siehe `.github/workflows/deploy.yml`).

## ✏️ Inhalte bearbeiten

Alle Lerninhalte stehen in **`src/data/content.ts`** – ein einziges, typisiertes
Array von Themen (Lernzettel, Karteikarten, Fragen). Nichts ist in den
Komponenten fest verdrahtet, du kannst den Text dort direkt anpassen. Die Inhalte
wurden aus den Kurs-PDFs extrahiert und fachlich gegengeprüft.

## 🛠️ Tech-Stack

Vite · React 19 · TypeScript (strict) · Tailwind CSS v4 · shadcn-Style-UI auf
Radix · lucide-react · Framer Motion · Recharts · zustand (localStorage) ·
React Router.
