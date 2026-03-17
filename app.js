
/* IHK Doku Wizard - Offline app */
const STORAGE_KEY = "ihk-doku-project-v1";
const BACKUP_INTERVALS_MIN = [10, 30, 60, 120, 180, 240, 300, 420, 600, 1440, 2280, 2880];
const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

localforage.config({
  name: "IHK-Doku-Wizard",
  storeName: "projects"
});

const BLOCKS = [
  {
    id: "summary",
    title: "Projektbeschreibung & Ziel",
    subtitle: "Worum geht es und welches Ergebnis wird erreicht?",
    required: true,
    type: "text",
    hint: "Du beantwortest hier die Basis: Anlass, Ziel, Abgrenzung, Ergebnis/Abnahme und Nutzen (alles anonymisiert).",
    fields: [
      {
        id: "anlass",
        label: "Anlass / Problem",
        required: true,
        minChars: 80,
        question: "Warum wird das Projekt gemacht? Was ist der konkrete Ausloeser (Problem, Wunsch, Audit, Wachstum, Umstellung)?",
        hint: "Nenne Ausgangslage, wer betroffen ist, und warum das ein Problem ist (Impact).",
        checklist: ["Ausgangslage in 1-2 Saetzen", "Konkretes Problem", "Impact (z. B. Zeit, Kosten, Risiko)"],
        template: "Ausgangslage: <kurz beschreiben>\\nProblem: <was klappt heute nicht?>\\nImpact: <warum ist das wichtig?>",
        examples: {
          fisi: "Ausgangslage: Server werden manuell geprueft.\\nProblem: Ausfaelle werden teils zu spaet bemerkt.\\nImpact: Reaktionszeiten sind hoch und Stoerungen dauern laenger.",
          fiae: "Ausgangslage: Tickets werden in Excel gepflegt.\\nProblem: Dopplungen und fehlende Transparenz.\\nImpact: Bearbeitung dauert laenger und Prioritaeten gehen verloren.",
          fidpa: "Ausgangslage: Daten liegen verteilt in mehreren Systemen.\\nProblem: Keine zentrale Auswertung.\\nImpact: Entscheidungen basieren auf unvollstaendigen Informationen."
        }
      },
      {
        id: "ziel",
        label: "Projektziel (messbar)",
        required: true,
        minChars: 80,
        question: "Was ist am Ende fertig? Formuliere ein messbares Ziel (Was? Woran erkennt man es?).",
        hint: "Beschreibe das Ergebnis so, dass eine fremde Person es abnehmen kann.",
        checklist: ["Ergebnis/Produkt", "Messkriterium (Abnahme)", "Nutzen/Verbesserung"],
        template: "Ziel: <was wird eingefuehrt/gebaut?>\\nAbnahmekriterium: <woran sieht man: Ziel erreicht?>\\nErwarteter Effekt: <z. B. weniger Ausfallzeit, schnellere Bearbeitung>",
        examples: {
          fisi: "Ziel: Ein Monitoring-System ueberwacht <Systeme> zentral.\\nAbnahmekriterium: Alerts bei Ausfall innerhalb von <x> Minuten.\\nEffekt: Reaktionszeit sinkt deutlich.",
          fiae: "Ziel: Ein Ticket-System verwaltet Anfragen zentral.\\nAbnahmekriterium: Tickets haben Statusfluss und Rollenrechte.\\nEffekt: Bearbeitung wird nachvollziehbar und schneller.",
          fidpa: "Ziel: Ein ETL-Workflow erzeugt taegliche Reports.\\nAbnahmekriterium: Report wird automatisch erstellt und ist plausibel.\\nEffekt: Kennzahlen sind tagesaktuell verfuegbar."
        }
      },
      {
        id: "abgrenzung",
        label: "Abgrenzung / Nicht-Ziele",
        required: true,
        minChars: 50,
        question: "Was gehoert bewusst NICHT zum Projektumfang (Scope)?",
        hint: "IHK mag klare Abgrenzung: Was machst du nicht, um im Zeitrahmen zu bleiben?",
        checklist: ["Mind. 2 Nicht-Ziele", "Begruendung (Zeit/Budget/Risiko)", "Hinweis auf spaetere Ausbaustufen"],
        template: "- Nicht im Scope: <...>\\n- Nicht im Scope: <...>\\nBegruendung: <kurz>",
        examples: {
          fisi: "- Nicht im Scope: Monitoring aller Client-PCs.\\n- Nicht im Scope: Komplettes Patch-Management.\\nBegruendung: Fokus auf Server und Kernsysteme im Zeitrahmen.",
          fiae: "- Nicht im Scope: Mobile App.\\n- Nicht im Scope: Vollstaendige ERP-Integration.\\nBegruendung: Kernprozess zuerst stabil liefern.",
          fidpa: "- Nicht im Scope: Historische Datenmigration aller Jahre.\\n- Nicht im Scope: Vollautomatische Prognosen.\\nBegruendung: Erst Datenqualitaet und Reporting etablieren."
        }
      },
      {
        id: "ergebnis",
        label: "Lieferergebnis & Abnahme",
        required: true,
        minChars: 60,
        question: "Was lieferst du konkret (Artefakte) und wer nimmt es ab?",
        hint: "Nenne 3-6 konkrete Ergebnisse (z. B. System, Konfig, Doku, Uebergabe) und Abnahmepunkt.",
        checklist: ["Artefakte (3-6 Punkte)", "Abnahme durch Rolle/Person", "Abnahmekriterien genannt"],
        template: "Lieferergebnisse:\\n- <...>\\n- <...>\\n- <...>\\nAbnahme: <wer?> nach <welchen Kriterien?>",
        examples: {
          fisi: "Lieferergebnisse: Monitoring-Server, Agent-Deployment, Alert-Regeln, Betriebsdoku.\\nAbnahme: IT-Betrieb prueft Alerts und Dashboard.",
          fiae: "Lieferergebnisse: Web-App, Rollen/Rechte, Tests, Benutzerkurzanleitung.\\nAbnahme: Key-User testet Kernfaelle.",
          fidpa: "Lieferergebnisse: ETL-Skripte, Datenmodell, Report, Plausibilitaetschecks.\\nAbnahme: Fachbereich bestaetigt Kennzahlen."
        }
      },
      {
        id: "nutzen",
        label: "Nutzen (fachlich/wirtschaftlich)",
        required: true,
        minChars: 60,
        question: "Welchen Nutzen bringt die Loesung? (Zeit, Kosten, Qualitaet, Risiko)",
        hint: "Wenn moeglich: eine Zahl nennen (z. B. Minuten/Stoerung, Tickets/Tag, Ausfallzeit).",
        checklist: ["1-3 Nutzenpunkte", "mind. 1 messbare Groesse", "Bezug zum Anlass"],
        template: "- Nutzen: <...>\\n- Nutzen: <...>\\nMessbar: <z. B. Reaktionszeit von X auf Y>",
        examples: {
          fisi: "- Nutzen: Stoerungen werden frueher erkannt.\\nMessbar: Alert innerhalb von <x> Minuten statt manueller Kontrolle.",
          fiae: "- Nutzen: Weniger Doppelarbeit und Transparenz.\\nMessbar: Bearbeitungszeit pro Ticket sinkt um <x>%.",
          fidpa: "- Nutzen: Schnellere Auswertung und bessere Datenbasis.\\nMessbar: Reportlaufzeit <x> Minuten statt manuell."
        }
      }
    ],
    examples: {
      fisi: "Im Rahmen des Projekts wird ein zentrales Monitoring-System eingefuehrt, um Ausfaelle fruehzeitig zu erkennen.",
      fiae: "Es wird ein internes Ticket-Tool entwickelt, um Support-Anfragen effizient zu priorisieren.",
      fidpa: "Es wird ein Prozess zur Auswertung von Logdaten aufgebaut, um Fehlerquellen zu identifizieren."
    }
  },
  {
    id: "ist",
    title: "IST-Analyse",
    subtitle: "Wie ist der aktuelle Zustand?",
    required: true,
    type: "text",
    hint: "Beschreibe den aktuellen Zustand so, dass das Problem nachvollziehbar ist: Umfeld, Probleme, Randbedingungen, Kennzahlen (optional).",
    fields: [
      {
        id: "umfeld",
        label: "Aktueller Zustand (Umfeld)",
        required: true,
        minChars: 80,
        question: "Wie sieht das Umfeld heute aus (Systeme, Standorte, Nutzer, Prozess)?",
        hint: "Beschreibe nur das, was fuer dein Projekt relevant ist. Keine Interna: anonymisieren.",
        checklist: ["Systeme/Komponenten genannt", "Betroffene Nutzer/Rollen", "Kurz und relevant"],
        template: "Umfeld:\\n- Systeme: <...>\\n- Nutzer/Rollen: <...>\\n- Prozess heute: <...>",
        examples: {
          fisi: "Umfeld: 2 Standorte, ca. 20 Server.\\nProzess heute: Statuskontrolle erfolgt manuell per RDP/SSH.",
          fiae: "Umfeld: Support-Team mit mehreren Bearbeitern.\\nProzess heute: Anfragen per Mail + Excel-Liste.",
          fidpa: "Umfeld: Daten aus <System A> und <System B>.\\nProzess heute: Auswertung erfolgt ad hoc manuell."
        }
      },
      {
        id: "probleme",
        label: "Probleme / Schwachstellen",
        required: true,
        minChars: 80,
        question: "Welche konkreten Probleme gibt es aktuell? (mind. 3 Punkte)",
        hint: "Nicht allgemein bleiben. Formuliere: Problem -> Auswirkung -> Beispiel.",
        checklist: ["Mind. 3 Probleme", "Auswirkung pro Problem", "Bezug zum Anlass"],
        template: "- Problem: <...> -> Auswirkung: <...>\\n- Problem: <...> -> Auswirkung: <...>\\n- Problem: <...> -> Auswirkung: <...>",
        examples: {
          fisi: "- Problem: Keine zentralen Alerts -> Auswirkung: Ausfaelle werden spaet bemerkt.\\n- Problem: Keine Trends -> Auswirkung: Kapazitaet schwer planbar.\\n- Problem: Keine Historie -> Auswirkung: Ursachenanalyse dauert lange.",
          fiae: "- Problem: Doppel-Eintraege -> Auswirkung: Aufwand steigt.\\n- Problem: Kein Status -> Auswirkung: Nachfragen nehmen zu.\\n- Problem: Kein Reporting -> Auswirkung: Keine Auswertung moeglich.",
          fidpa: "- Problem: Uneinheitliche Daten -> Auswirkung: Kennzahlen nicht vergleichbar.\\n- Problem: Manuelle Schritte -> Auswirkung: Fehleranfaellig.\\n- Problem: Kein Data Dictionary -> Auswirkung: Missverstaendnisse."
        }
      },
      {
        id: "rahmen",
        label: "Randbedingungen",
        required: true,
        minChars: 50,
        question: "Welche Vorgaben/Constraints musst du einhalten? (z. B. DSGVO, Budget, Betrieb, vorhandene Tools)",
        hint: "Hier sammelst du alle Einschraenkungen, die deine Loesung beeinflussen.",
        checklist: ["Sicherheit/Datenschutz", "Budget/Zeit", "Betrieb/Kompatibilitaet"],
        template: "- Datenschutz/Sicherheit: <...>\\n- Betrieb/Technik: <...>\\n- Budget/Zeit: <...>",
        examples: {
          fisi: "- Betrieb: Keine Cloud, nur On-Prem.\\n- Sicherheit: Zugriff nur ueber Rollen.\\n- Zeit: Umsetzung im IHK-Rahmen.",
          fiae: "- Datenschutz: Keine echten Kundendaten im Test.\\n- Technik: Browser-Unterstuetzung.\\n- Zeit: Fokus auf Kernfeatures.",
          fidpa: "- Daten: Zugriff nur read-only.\\n- Technik: Nutzung vorhandener DB.\\n- Zeit: Keine Vollmigration."
        }
      },
      {
        id: "nachweis",
        label: "Nachweis / Kennzahlen (optional, aber stark)",
        required: false,
        minChars: 0,
        question: "Woran erkennt man die Probleme heute? (z. B. Ausfallzeiten, Ticketanzahl, Laufzeiten)",
        hint: "Schon 1-2 Zahlen oder Beobachtungen reichen, um das Projekt zu begruenden.",
        checklist: ["Mind. 1 Kennzahl oder Beobachtung", "Quelle/Zeitraum kurz"],
        template: "Beobachtung/Kennzahl: <...>\\nQuelle/Zeitraum: <...>",
        examples: {
          fisi: "Kennzahl: Stoerungen werden im Schnitt nach >30 Min bemerkt (manuelle Kontrollen).",
          fiae: "Beobachtung: Hohe Rueckfragen, weil Status nicht sichtbar ist.",
          fidpa: "Kennzahl: Report-Erstellung dauert manuell ca. 2 Std."
        }
      }
    ],
    examples: {
      fisi: "Aktuell werden Serverzustaende manuell geprueft, wodurch Ausfaelle spaet erkannt werden.",
      fiae: "Das Unternehmen nutzt aktuell Excel-Listen, was zu doppelten Eintraegen fuehrt.",
      fidpa: "Daten liegen in mehreren Systemen ohne zentrale Auswertung."
    }
  },
  {
    id: "soll",
    title: "SOLL-Konzept",
    subtitle: "Welcher Zielzustand ist vorgesehen?",
    required: true,
    type: "text",
    hint: "Beschreibe Zielbild, Loesungskonzept, Alternativen/Entscheidung sowie Sicherheit und Betrieb. Das ist ein Kernteil der Bewertung.",
    fields: [
      {
        id: "zielbild",
        label: "Zielbild (Zielzustand)",
        required: true,
        minChars: 80,
        question: "Wie sieht der Zielzustand aus (Architektur/Topologie/Prozess)?",
        hint: "Beschreibe Komponenten und Daten-/Signalfluss. Verweise bei Bedarf auf eine Anlage (Diagramm).",
        checklist: ["Komponenten genannt", "Daten-/Signalfluss", "Betriebsort (On-Prem/Cloud)"],
        template: "Zielbild:\\n- Komponenten: <...>\\n- Ablauf/Flow: <...>\\n- Betrieb: <...>\\nAnlage: <z. B. Diagramm 1>",
        examples: {
          fisi: "Zielbild: Zentraler Monitoring-Server sammelt Metriken/Logs von Servern und erzeugt Alerts.\\nAnlage: Topologie-Diagramm.",
          fiae: "Zielbild: Web-App mit Backend-API und Datenbank; Rollensteuerung fuer Nutzer.\\nAnlage: Architekturdiagramm.",
          fidpa: "Zielbild: ETL-Pipeline extrahiert Daten, bereinigt sie und schreibt Kennzahlen in ein Reporting-Model."
        }
      },
      {
        id: "konzept",
        label: "Loesungskonzept (Wie genau?)",
        required: true,
        minChars: 120,
        question: "Wie setzt du das Zielbild um? (Tools/Produkte, Schnittstellen, wichtige Konfigurationen)",
        hint: "So schreiben, dass jemand die Loesung nachbauen koennte (ohne interne Details).",
        checklist: ["Tool/Produkt genannt", "Schnittstellen/Protokolle", "Wichtige Einstellungen/Parameter"],
        template: "Konzept:\\n- Tool/Produkt: <...>\\n- Schnittstellen/Protokolle: <...>\\n- Konfiguration (anonymisiert): <...>\\n- Rechte/Rollen: <...>",
        examples: {
          fisi: "Konzept: Monitoring mit Agenten auf Servern; Alerting per E-Mail; Dashboard pro Service.",
          fiae: "Konzept: REST-API, UI, Auth via Rollen; Logging und Fehlerbehandlung vorgesehen.",
          fidpa: "Konzept: Extraktion per SQL, Transformation in Python, Laden ins Reporting-Schema."
        }
      },
      {
        id: "alternativen",
        label: "Alternativen & Entscheidung (Make-or-Buy)",
        required: true,
        minChars: 80,
        question: "Welche 2-3 Alternativen gab es und warum hast du dich so entschieden?",
        hint: "Nenne Bewertungskriterien (Kosten, Betrieb, Sicherheit, Aufwand, Kompatibilitaet).",
        checklist: ["Mind. 2 Alternativen", "Kriterien genannt", "Entscheidung begruendet"],
        template: "Alternativen:\\n1) <Alternative A> (Pro/Contra)\\n2) <Alternative B> (Pro/Contra)\\nEntscheidung: <...> weil <Kriterien>",
        examples: {
          fisi: "Alternative: SaaS vs. On-Prem. Entscheidung: On-Prem wegen Vorgaben und Datenhaltung.",
          fiae: "Alternative: SaaS-Tool vs. Eigenentwicklung. Entscheidung: Eigenentwicklung wegen Anpassbarkeit und Integrationen.",
          fidpa: "Alternative: BI-Dienst vs. eigene Pipeline. Entscheidung: eigene Pipeline wegen Datenkontrolle."
        }
      },
      {
        id: "sicherheit",
        label: "Sicherheit & Datenschutz",
        required: true,
        minChars: 60,
        question: "Wie stellst du Sicherheit/DSGVO sicher? (Zugriff, Logging, Passwoerter, Anonymisierung)",
        hint: "Kurz die wichtigsten Massnahmen nennen. Keine echten Passwoerter/IPs in die Doku.",
        checklist: ["Zugriffsrechte", "Anonymisierung", "Protokollierung/Logs"],
        template: "- Zugriff: <Rollen/Rechte>\\n- Daten: <Anonymisierung/Minimalprinzip>\\n- Logs: <was wird protokolliert?>\\n- Geheimnisse: <wie werden sie gespeichert?>",
        examples: {
          fisi: "- Zugriff via Rollen.\\n- Alerts ohne interne IPs.\\n- Admin-Zugaenge nur fuer Betrieb.",
          fiae: "- Login mit Rollen.\\n- Testdaten anonymisiert.\\n- Secrets nicht im Code.",
          fidpa: "- Zugriff read-only.\\n- Pseudonymisierung.\\n- Validierungslogs fuer Datenqualitaet."
        }
      },
      {
        id: "betrieb",
        label: "Betrieb / Wartung / Backup",
        required: true,
        minChars: 60,
        question: "Wie wird die Loesung betrieben (Updates, Monitoring, Backup/Restore, Doku, Uebergabe)?",
        hint: "Das ist bei FiSi besonders wichtig, gibt aber auch bei FiAe/FiDPA viele Punkte.",
        checklist: ["Update/Wartung", "Monitoring/Alerting", "Backup/Restore oder Datenhaltung"],
        template: "- Betrieb: <wer betreibt?>\\n- Updates: <wie/wo?>\\n- Monitoring: <was wird ueberwacht?>\\n- Backup: <was, wie oft, Restore-Test?>",
        examples: {
          fisi: "- Betrieb im Rechenzentrum; Updates nach Wartungsfenster; Backup taeglich.",
          fiae: "- Deployment per Pipeline; Monitoring via Logs/Metriken; DB-Backup nach Plan.",
          fidpa: "- ETL laeuft geplant; Fehler werden geloggt; Daten werden versioniert/gesichert."
        }
      }
    ],
    examples: {
      fisi: "Ein zentrales Dashboard liefert Echtzeit-Alerts und reduziert Reaktionszeiten.",
      fiae: "Ein Web-Portal buendelt alle Tickets mit klaren Statusfluesse.",
      fidpa: "Ein ETL-Workflow erzeugt taegliche Reports und Kennzahlen."
    }
  },
  {
    id: "requirements",
    title: "Anforderungen (MUSS/KANN)",
    subtitle: "Welche Anforderungen sind verbindlich, welche optional?",
    required: true,
    type: "requirements",
    hint: "Trenne klare Muss-Kriterien von Kann-Wuenschen. Formuliere testbar (ja/nein), nicht schwammig.",
    examples: {
      fisi: "MUSS: 24/7-Monitoring; KANN: SMS-Alert zusaetzlich zu E-Mail.",
      fiae: "MUSS: DSGVO-konformer Login; KANN: Export als CSV.",
      fidpa: "MUSS: Datenaufbereitung in < 2h; KANN: Visualisierung im Dashboard."
    }
  },
  {
    id: "planning",
    title: "Projektplanung",
    subtitle: "Arbeitspakete, Zeitplan, Meilensteine.",
    required: true,
    type: "text",
    hint: "Du zeigst hier, dass du strukturiert planst: Arbeitspakete, Stunden, Ressourcen, Risiken und Meilensteine.",
    fields: [
      {
        id: "arbeitspakete",
        label: "Arbeitspakete (Reihenfolge)",
        required: true,
        minChars: 80,
        question: "Welche Arbeitspakete fuehrst du durch (in sinnvoller Reihenfolge)?",
        hint: "Liste 6-12 Arbeitspakete. Formuliere so, dass man sie spaeter im Soll/Ist wiederfindet.",
        checklist: ["6-12 Pakete", "logische Reihenfolge", "pakete sind klar benannt"],
        template: "1) Analyse IST\\n2) SOLL-Konzept & Auswahl\\n3) Detailplanung\\n4) Umsetzung (Installation/Implementierung)\\n5) Tests\\n6) Dokumentation\\n7) Uebergabe/Abnahme",
        examples: {
          fisi: "Analyse -> Toolauswahl -> Installation -> Agenten/Rollen -> Alerting -> Tests -> Uebergabe.",
          fiae: "Anforderungen -> Architektur -> Implementierung -> Tests -> Doku -> Abnahme.",
          fidpa: "Datenquellen -> Modell -> ETL -> Reporting -> Validierung -> Abnahme."
        }
      },
      {
        id: "zeit",
        label: "Zeitplanung (Stunden)",
        required: true,
        minChars: 60,
        question: "Wie verteilst du die Stunden (Analyse/Planung/Umsetzung/Test/Doku/Uebergabe)?",
        hint: "Gib pro Phase Stunden an. Nutze spaeter den Soll/Ist-Vergleich, um Abweichungen zu erklaeren.",
        checklist: ["Stunden pro Phase", "Summe passt zum Ziel", "Realistische Puffer"],
        template: "- Analyse: <x> Std\\n- Planung: <x> Std\\n- Umsetzung: <x> Std\\n- Test: <x> Std\\n- Doku: <x> Std\\n- Uebergabe: <x> Std\\nSumme: <x> Std",
        examples: {
          fisi: "Analyse 10, Planung 12, Umsetzung 34, Test 12, Doku 10, Uebergabe 2 (Summe 80).",
          fiae: "Analyse 12, Planung 12, Umsetzung 30, Test 14, Doku 10, Uebergabe 2 (Summe 80).",
          fidpa: "Analyse 12, Planung 10, Umsetzung 32, Test 14, Doku 10, Uebergabe 2 (Summe 80)."
        }
      },
      {
        id: "ressourcen",
        label: "Ressourcen (Systeme/Tools/Personen)",
        required: true,
        minChars: 50,
        question: "Welche Ressourcen brauchst du? (Systeme, Zugriffe, Tools, Ansprechpartner)",
        hint: "Zeigt, dass du die Abhaengigkeiten im Blick hast. Anonymisiere Personennamen wenn noetig.",
        checklist: ["Systeme/Umgebungen", "Zugaenge/Rollen", "Ansprechpartner/Stakeholder"],
        template: "- Systeme/Umgebungen: <...>\\n- Tools: <...>\\n- Zugaenge: <...>\\n- Ansprechpartner: <Rolle/Funktion>",
        examples: {
          fisi: "VM-Host, Test-VLAN, Admin-Zugang (zeitlich begrenzt), Betrieb als Abnahme.",
          fiae: "Dev/Test-Umgebung, Repo, Build-Pipeline, Key-User fuer Abnahme.",
          fidpa: "DB-Readonly, Python-Umgebung, Fachbereich fuer Kennzahlen."
        }
      },
      {
        id: "risiken",
        label: "Risiken & Gegenmassnahmen",
        required: true,
        minChars: 60,
        question: "Was kann schiefgehen und wie reduzierst du das Risiko?",
        hint: "Mind. 3 Risiken + passende Massnahme. Das gibt oft viele Punkte.",
        checklist: ["Mind. 3 Risiken", "Massnahme pro Risiko", "Risiken sind realistisch"],
        template: "- Risiko: <...> -> Massnahme: <...>\\n- Risiko: <...> -> Massnahme: <...>\\n- Risiko: <...> -> Massnahme: <...>",
        examples: {
          fisi: "Risiko: Firewall-Regeln fehlen -> Massnahme: Abstimmung + Testfenster.",
          fiae: "Risiko: Anforderungen unklar -> Massnahme: Abnahme der User Stories vor Umsetzung.",
          fidpa: "Risiko: Datenqualitaet -> Massnahme: Validierung + Plausibilitaetschecks."
        }
      },
      {
        id: "meilensteine",
        label: "Meilensteine / Abnahmen",
        required: true,
        minChars: 50,
        question: "Welche Meilensteine gibt es (z. B. Konzept fertig, Implementierung fertig, Test/Abnahme)?",
        hint: "3-6 Meilensteine reichen. Schreib jeweils, was 'fertig' bedeutet.",
        checklist: ["3-6 Meilensteine", "Kriterium pro Meilenstein", "Abnahme genannt"],
        template: "- MS1: IST-Analyse abgeschlossen (Dokument vorhanden)\\n- MS2: SOLL-Konzept freigegeben\\n- MS3: Umsetzung abgeschlossen\\n- MS4: Tests bestanden\\n- MS5: Abnahme/Uebergabe",
        examples: {
          fisi: "MS: Monitoring-Server laeuft; Alerts getestet; Uebergabe an Betrieb.",
          fiae: "MS: Kernfeatures implementiert; Tests gruen; Abnahme durch Key-User.",
          fidpa: "MS: ETL laeuft; Kennzahlen validiert; Report abgenommen."
        }
      }
    ],
    examples: {
      fisi: "Analyse, Auswahl Monitoring-Tool, Installation, Tests, Uebergabe.",
      fiae: "Anforderungen, Architektur, Implementierung, Tests, Dokumentation.",
      fidpa: "Datenquellen pruefen, ETL-Plan, Modellierung, Reporting, Tests."
    }
  },
  {
    id: "implementation",
    title: "Umsetzung",
    subtitle: "Wie wurde das Projekt umgesetzt?",
    required: true,
    type: "text",
    hint: "Beschreibe die Umsetzung so, dass sie nachvollziehbar ist. Keine geheimen Daten (IPs, Passwoerter) in die Doku.",
    fields: [
      {
        id: "schritte",
        label: "Durchfuehrung (Schrittfolge)",
        required: true,
        minChars: 120,
        question: "Welche konkreten Schritte hast du umgesetzt? (kurz, aber nachvollziehbar)",
        hint: "Schreibe in der Reihenfolge, in der du gearbeitet hast. Verweise auf Anlagen (Screenshots).",
        checklist: ["Reihenfolge stimmt", "Wichtige Schritte genannt", "Anlagenverweise optional"],
        template: "Schritt 1: <...>\\nSchritt 2: <...>\\nSchritt 3: <...>\\n...\\nHinweis: Details (Screenshots/Diagramme) siehe Anlagen.",
        examples: {
          fisi: "Installation -> Grundkonfiguration -> Agenten ausrollen -> Services anlegen -> Alerting testen -> Dashboard erstellen.",
          fiae: "Projektstruktur -> API -> Datenbank -> UI -> Auth -> Tests -> Deployment.",
          fidpa: "Extraktion -> Transformation -> Laden -> Report -> Validierung -> Automatisierung."
        }
      },
      {
        id: "technik",
        label: "Technische Details (anonymisiert)",
        required: true,
        minChars: 80,
        question: "Welche wichtigen technischen Einstellungen/Komponenten waren entscheidend?",
        hint: "Erwaehne z. B. Ports/Protokolle, Rollen, Service-Namen, Pfade, aber anonymisiert.",
        checklist: ["Komponenten/Configs genannt", "Anonymisiert", "Begruendung bei wichtigen Parametern"],
        template: "- Komponenten: <...>\\n- Wichtige Konfiguration: <...>\\n- Rechte/Rollen: <...>\\n- Logging/Monitoring: <...>",
        examples: {
          fisi: "Agent kommuniziert ueber TLS; Rollen fuer Admin/Viewer; Alerts via Mail-Gateway.",
          fiae: "API-Endpoints, DB-Migrationen, Rollenmodell, Error-Handling, Logging.",
          fidpa: "SQL-Queries (anonymisiert), Transformationsregeln, Datenvalidierung, Scheduling."
        }
      },
      {
        id: "entscheidungen",
        label: "Entscheidungen (Warum so?)",
        required: true,
        minChars: 60,
        question: "Welche wichtigen Entscheidungen hast du getroffen und warum?",
        hint: "Z. B. Produktwahl, Architekturentscheidung, Sicherheitsentscheidung.",
        checklist: ["Mind. 2 Entscheidungen", "Begruendung", "Bezug zu Anforderungen"],
        template: "- Entscheidung: <...> -> Begruendung: <...>\\n- Entscheidung: <...> -> Begruendung: <...>",
        examples: {
          fisi: "On-Prem statt Cloud wegen Vorgaben; Agent-basiert wegen besserer Sichtbarkeit.",
          fiae: "Rollenbasiert wegen Datenschutz; REST-API fuer klare Trennung UI/Backend.",
          fidpa: "Batch-ETL statt Streaming wegen Datenquelle; Validierung wegen Datenqualitaet."
        }
      },
      {
        id: "probleme",
        label: "Probleme & Loesungen",
        required: true,
        minChars: 60,
        question: "Welche Probleme sind aufgetreten und wie hast du sie geloest?",
        hint: "Das wirkt realistisch und zeigt Kompetenz. 2-4 Punkte reichen.",
        checklist: ["Mind. 2 Probleme", "Loesung pro Problem", "Lerneffekt kurz"],
        template: "- Problem: <...> -> Loesung: <...>\\n- Problem: <...> -> Loesung: <...>",
        examples: {
          fisi: "Problem: Firewall blockiert -> Loesung: Regel abgestimmt, Testfenster genutzt.",
          fiae: "Problem: Edge-Case im Statusfluss -> Loesung: Tests erweitert, Logik angepasst.",
          fidpa: "Problem: Fehlende Werte -> Loesung: Bereinigung + Default-Regel + Reporthinweis."
        }
      }
    ],
    examples: {
      fisi: "Server wurde im VLAN eingebunden, Agenten installiert und Benachrichtigungen konfiguriert.",
      fiae: "Backend in Node.js, Frontend mit React, Authentifizierung ueber OAuth.",
      fidpa: "Daten werden per SQL extrahiert und in Python bereinigt."
    }
  },
  {
    id: "testing",
    title: "Test & Abnahme",
    subtitle: "Wie wurde die Loesung geprueft?",
    required: true,
    type: "text",
    hint: "Zeige, dass du geplant testest: Testkonzept, konkrete Testfaelle, Ergebnisse und Abnahme.",
    fields: [
      {
        id: "konzept",
        label: "Testkonzept",
        required: true,
        minChars: 60,
        question: "Welche Testarten und Testumgebung nutzt du? (Funktion, Integration, Last, Sicherheit)",
        hint: "Kurz beschreiben, was du testest und wo (Test/Prod).",
        checklist: ["Testumgebung genannt", "Testarten genannt", "Bezug zu Anforderungen"],
        template: "Testumgebung: <Testsystem>\\nTestarten: <Funktion/Integration/...>\\nZiel: <was soll nachgewiesen werden?>",
        examples: {
          fisi: "Testumgebung: Test-VLAN.\\nTestarten: Funktion (Alerts), Integration (Mail), Last (Checks).",
          fiae: "Testumgebung: Staging.\\nTestarten: Unit/Integration/E2E fuer Kernprozesse.",
          fidpa: "Testumgebung: Test-DB.\\nTestarten: Plausibilitaet, Laufzeit, Datenqualitaet."
        }
      },
      {
        id: "faelle",
        label: "Testfaelle (konkret)",
        required: true,
        minChars: 120,
        question: "Nenne 5-10 konkrete Testfaelle mit erwarteten Ergebnissen.",
        hint: "Am besten als Liste: Testfall -> Erwartung -> Ergebnis.",
        checklist: ["5-10 Testfaelle", "Erwartung pro Fall", "Ergebnis dokumentiert"],
        template: "- Testfall: <...> | Erwartung: <...> | Ergebnis: <bestanden/nicht bestanden>\\n- Testfall: <...> | Erwartung: <...> | Ergebnis: <...>\\n- ...",
        examples: {
          fisi: "- Dienst stoppt | Erwartung: Alert nach <x> Min | Ergebnis: bestanden.\\n- Mail-Queue voll | Erwartung: Warnung | Ergebnis: bestanden.",
          fiae: "- Ticket anlegen | Erwartung: Status 'Neu' | Ergebnis: bestanden.\\n- Unberechtigter Zugriff | Erwartung: 403 | Ergebnis: bestanden.",
          fidpa: "- Fehlende Werte | Erwartung: werden markiert | Ergebnis: bestanden.\\n- Laufzeit | Erwartung: < 2h | Ergebnis: bestanden."
        }
      },
      {
        id: "ergebnis",
        label: "Testergebnisse & Abnahme",
        required: true,
        minChars: 80,
        question: "Was war das Ergebnis der Tests und wie lief die Abnahme ab?",
        hint: "Wenn etwas nicht bestand: kurz sagen, wie du es behoben hast.",
        checklist: ["Zusammenfassung bestanden/nicht bestanden", "Fixes genannt", "Abnahme durch Rolle/Person"],
        template: "Testergebnis: <kurz zusammenfassen>\\nAbnahme: <wer?> nach <Kriterien>\\nOffene Punkte: <falls vorhanden>",
        examples: {
          fisi: "Alle Kern-Alerts getestet und dokumentiert. Abnahme durch IT-Betrieb nach Checkliste.",
          fiae: "Kernfaelle bestanden, 2 Bugs gefixt. Abnahme durch Key-User anhand Use-Cases.",
          fidpa: "Plausibilitaet ok, Laufzeit im Rahmen. Abnahme durch Fachbereich (Kennzahlenvergleich)."
        }
      }
    ],
    examples: {
      fisi: "Failover-Test der Alerting-Kette und Lasttest des Monitoring-Servers.",
      fiae: "Unit-Tests fuer Kernlogik, Abnahme durch Key-User.",
      fidpa: "Vergleich der Reportwerte mit manueller Stichprobe."
    }
  },
  {
    id: "economics",
    title: "Wirtschaftlichkeitsbetrachtung",
    subtitle: "Kosten, Nutzen, Make-or-Buy.",
    required: true,
    type: "economics",
    hint: "Kosten gegenueberstellen, Make-or-Buy vergleichen und Entscheidung begruenden.",
    examples: {
      fisi: "Eigenleistung: 40 Std x 40 EUR, Lizenzkosten 0 EUR, Hardware 300 EUR.",
      fiae: "Eigenentwicklung vs. SaaS-Lizenzkosten, Amortisation berechnen.",
      fidpa: "Aufwand Datenanalyse gegenueber externem BI-Dienst."
    }
  },
  {
    id: "time_compare",
    title: "Soll/Ist-Zeitvergleich",
    subtitle: "Geplante vs. tatsaechliche Stunden.",
    required: true,
    type: "time_compare",
    hint: "Zeige, wie der Zeitplan eingehalten wurde. Abweichungen kurz erklaeren (spaeter in Reflexion).",
    examples: {
      fisi: "Plan 80 Std, Ist 78 Std.",
      fiae: "Plan 80 Std, Ist 84 Std (mehr Testing).",
      fidpa: "Plan 80 Std, Ist 76 Std."
    }
  },
  {
    id: "reflection",
    title: "Fazit & Reflexion",
    subtitle: "Was lief gut, was wuerdest du verbessern?",
    required: true,
    type: "text",
    hint: "Reflexion ist Pflicht: Zielerreichung, Lessons Learned, Ausblick.",
    fields: [
      {
        id: "ziel",
        label: "Zielerreichung",
        required: true,
        minChars: 60,
        question: "Wurden die Ziele erreicht? Belege kurz (z. B. Tests, Kennzahlen, Abnahme).",
        hint: "Beziehe dich auf deine Abnahmekriterien aus der Projektbeschreibung.",
        checklist: ["Ziele referenziert", "Beleg/Nachweis", "Ehrlich bei Abweichungen"],
        template: "Zielerreichung: <...>\\nNachweis: <Tests/Kennzahl/Abnahme>\\nAbweichungen: <falls vorhanden>",
        examples: {
          fisi: "Ziel erreicht: Alerts kommen innerhalb von <x> Min. Nachweis: dokumentierte Tests + Abnahme.",
          fiae: "Ziel erreicht: Kernprozess umgesetzt. Nachweis: E2E-Tests + Abnahmeprotokoll.",
          fidpa: "Ziel erreicht: Report automatisch. Nachweis: Laufzeitmessung + Kennzahlenvergleich."
        }
      },
      {
        id: "lessons",
        label: "Was lief gut / schlecht (Lessons Learned)",
        required: true,
        minChars: 80,
        question: "Was lief gut, was lief schlecht, und warum?",
        hint: "2-4 Punkte reichen. Beobachtung -> Ursache -> was naechstes Mal anders.",
        checklist: ["Mind. 2 Punkte", "Ursache genannt", "Konkrete Verbesserungsidee"],
        template: "- Gut: <...> (weil ...)\\n- Schlecht: <...> (weil ...)\\nVerbesserung: <...>",
        examples: {
          fisi: "Gut: Tests frueh gemacht. Schlecht: Rechtekonzept spaet geklaert. Verbesserung: frueher abstimmen.",
          fiae: "Gut: Iterativ geliefert. Schlecht: Aufwand fuer Bugs unterschaetzt. Verbesserung: mehr Puffer.",
          fidpa: "Gut: Datenvalidierung frueh. Schlecht: Datenqualitaet ueberraschte. Verbesserung: Profiling zu Beginn."
        }
      },
      {
        id: "ausblick",
        label: "Ausblick / Weiterentwicklung",
        required: true,
        minChars: 50,
        question: "Welche naechsten Schritte empfiehlst du nach dem Projekt?",
        hint: "2-5 konkrete Erweiterungen oder Betriebsaufgaben. Passt gut als letzter Eindruck.",
        checklist: ["2-5 Vorschlaege", "Prioritaet oder Begruendung", "Bezug zu Abgrenzung/Nicht-Zielen"],
        template: "Naechste Schritte:\\n- <...>\\n- <...>\\n- <...>",
        examples: {
          fisi: "Naechste Schritte: mehr Checks, Self-Healing, Erweiterung auf weitere Systeme.",
          fiae: "Naechste Schritte: weitere Rollen, Reporting, Integrationen.",
          fidpa: "Naechste Schritte: weitere Datenquellen, Dashboard, Automatisierte Anomalieerkennung."
        }
      }
    ],
    examples: {
      fisi: "Monitoring senkt Reaktionszeit, kuenftig wuerde ich mehr automatisieren.",
      fiae: "Zeitplanung war knapp, ich wuerde mehr Puffer fuer Tests einplanen.",
      fidpa: "Datenqualitaet war kritisch, kuenftig mehr Validierung."
    }
  },
  {
    id: "attachments",
    title: "Anlagen",
    subtitle: "Screenshots, Diagramme, Konfigurationen.",
    required: false,
    type: "attachments",
    hint: "Bilder hochladen und kurz beschreiben. Alles anonymisieren (Hostnames, IPs, Kunden).",
    examples: {
      fisi: "Monitoring-Dashboard Screenshot.",
      fiae: "Architekturdiagramm oder UI-Screenshot.",
      fidpa: "Datenflussdiagramm."
    }
  }
];

function buildWizardSteps() {
  const steps = [
    {
      kind: "setup",
      id: "setup",
      title: "Projekt-Setup",
      desc: "Trage links die Basisdaten ein. Ohne diese Daten wirkt die Doku unvollstaendig.",
      hint: "Pflicht: Projekttitel, Betrieb, Zeitraum, Beruf. Optional: Abteilung, Ansprechpartner, Projektumfeld."
    }
  ];

  for (const block of BLOCKS) {
    if (block.type === "text" && Array.isArray(block.fields) && block.fields.length) {
      for (const field of block.fields) {
        steps.push({
          kind: "field",
          id: `${block.id}.${field.id}`,
          blockId: block.id,
          fieldId: field.id,
          required: Boolean(block.required && field.required !== false),
          minChars: field.minChars || 0,
          title: `${block.title}: ${field.label}`,
          desc: field.question || block.subtitle,
          hint: field.hint || block.hint,
          checklist: Array.isArray(field.checklist) ? field.checklist : [],
          template: field.template || ""
        });
      }
      continue;
    }

    if (block.type === "requirements") {
      steps.push({
        kind: "requirements",
        id: "requirements.must",
        blockId: "requirements",
        fieldId: "must",
        required: true,
        minChars: 30,
        title: "Anforderungen: MUSS",
        desc: "Schreibe testbare MUSS-Anforderungen als Liste (jede Zeile eine Anforderung).",
        hint: "MUSS = zwingend notwendig. Formuliere so, dass man es pruefen kann.",
        checklist: ["Mind. 5 MUSS-Punkte", "Testbar (ja/nein)", "Keine vagen Worte ohne Zahl"],
        template: "- <MUSS-Anforderung 1>\\n- <MUSS-Anforderung 2>\\n- <MUSS-Anforderung 3>\\n- <MUSS-Anforderung 4>\\n- <MUSS-Anforderung 5>"
      });
      steps.push({
        kind: "requirements",
        id: "requirements.can",
        blockId: "requirements",
        fieldId: "can",
        required: true,
        minChars: 10,
        title: "Anforderungen: KANN",
        desc: "Schreibe optionale KANN-Anforderungen als Liste.",
        hint: "KANN = nice-to-have. Darf fehlen, ohne das Projektziel zu gefaehrden.",
        checklist: ["Mind. 2 KANN-Punkte", "Optional und klar getrennt von MUSS"],
        template: "- <KANN-Anforderung 1>\\n- <KANN-Anforderung 2>"
      });
      continue;
    }

    if (block.type === "economics") {
      steps.push({
        kind: "economics",
        id: "economics.rows",
        blockId: "economics",
        required: true,
        title: "Wirtschaftlichkeit: Kosten",
        desc: "Trage die Kosten in der Tabelle ein (Eigenleistung, Hardware/Lizenzen, ggf. weitere Positionen).",
        hint: "Wenn du keine echten Werte nennen darfst: verwende realistische Schaetzwerte und kennzeichne sie."
      });
      steps.push({
        kind: "economics",
        id: "economics.make_or_buy",
        blockId: "economics",
        fieldId: "makeOrBuy",
        required: true,
        minChars: 60,
        title: "Wirtschaftlichkeit: Make-or-Buy",
        desc: "Vergleiche kurz: Eigenleistung vs. Kaufen (SaaS/Produkt). Was ist warum sinnvoll?",
        hint: "Bewertungskriterien: Kosten, Aufwand, Betrieb, Sicherheit, Anpassbarkeit.",
        checklist: ["Mind. 2 Optionen", "Kriterien genannt", "Entscheidung begruendet"],
        template: "Option A (Eigenleistung): Pro/Contra\\nOption B (Kaufen): Pro/Contra\\nEntscheidung: <...> weil <...>"
      });
      steps.push({
        kind: "economics",
        id: "economics.notes",
        blockId: "economics",
        fieldId: "notes",
        required: true,
        minChars: 60,
        title: "Wirtschaftlichkeit: Nutzen & Begruendung",
        desc: "Begruende die Wirtschaftlichkeit: welchen Nutzen bringt die Loesung und warum lohnt es sich?",
        hint: "Wenn moeglich: Zeitersparnis / Risikoreduktion / Lizenzkosten / Betriebskosten nennen.",
        template: "Nutzen: <...>\\nBegruendung: <...>\\nHinweis: Werte ggf. geschaetzt/anonymisiert."
      });
      steps.push({
        kind: "economics",
        id: "economics.amortization",
        blockId: "economics",
        fieldId: "amortizationMonths",
        required: true,
        minChars: 1,
        title: "Wirtschaftlichkeit: Amortisation",
        desc: "Gib eine Amortisationsdauer an (z. B. in Monaten) oder begruende kurz, warum sie nicht sinnvoll berechenbar ist.",
        hint: "Beispiel: '6 Monate' oder 'nicht berechenbar, da ...'."
      });
      continue;
    }

    if (block.type === "time_compare") {
      steps.push({
        kind: "time_compare",
        id: "time_compare.rows",
        blockId: "time_compare",
        required: true,
        title: "Soll/Ist: Zeiten eintragen",
        desc: "Trage geplante und tatsaechliche Stunden pro Phase ein.",
        hint: "Abweichungen sind okay. Wichtig ist, dass du sie spaeter erklaerst."
      });
      continue;
    }

    if (block.type === "attachments") {
      steps.push({
        kind: "attachments",
        id: "attachments.items",
        blockId: "attachments",
        required: false,
        title: "Anlagen",
        desc: "Fuege Screenshots/Diagramme hinzu und beschreibe kurz, was man sieht.",
        hint: "Anonymisiere: keine echten Hostnames, IPs, Kundennamen oder Passwoerter."
      });
      continue;
    }
  }

  steps.push({
    kind: "finish",
    id: "finish",
    title: "Finaler Check & Export",
    desc: "Pruefe Vollstaendigkeit, entferne Platzhalter und exportiere als PDF/DOCX.",
    hint: "Tipp: Lies einmal komplett in der Vorschau. Achte auf Anonymisierung und klare Abnahme-Kriterien."
  });

  return steps;
}

let WIZARD_STEPS = buildWizardSteps();

const DEFAULT_STATE = {
  version: 2,
  meta: {
    title: "",
    company: "",
    department: "",
    contact: "",
    context: "",
    period: "",
    region: "",
    profession: "fisi",
    targetHours: 80,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  ai: {
    enabled: false,
    provider: "gemini",
    model: "gemini-1.5-flash",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/models",
    apiKey: "",
    optIn: false,
    tips: {}
  },
  blocks: {
    summary: { text: "", fields: { anlass: "", ziel: "", abgrenzung: "", ergebnis: "", nutzen: "" } },
    ist: { text: "", fields: { umfeld: "", probleme: "", rahmen: "", nachweis: "" } },
    soll: { text: "", fields: { zielbild: "", konzept: "", alternativen: "", sicherheit: "", betrieb: "" } },
    requirements: { must: "", can: "" },
    planning: { text: "", fields: { arbeitspakete: "", zeit: "", ressourcen: "", risiken: "", meilensteine: "" } },
    implementation: { text: "", fields: { schritte: "", technik: "", entscheidungen: "", probleme: "" } },
    testing: { text: "", fields: { konzept: "", faelle: "", ergebnis: "" } },
    economics: {
      rows: [
        { label: "Eigenleistung (Std x Satz)", cost: 0 },
        { label: "Hardware/Lizenzen", cost: 0 }
      ],
      makeOrBuy: "",
      notes: "",
      amortizationMonths: ""
    },
    time_compare: {
      rows: [
        { phase: "Analyse", planned: 10, actual: 10 },
        { phase: "Planung", planned: 12, actual: 12 },
        { phase: "Umsetzung", planned: 34, actual: 34 },
        { phase: "Test", planned: 12, actual: 10 },
        { phase: "Dokumentation", planned: 10, actual: 12 },
        { phase: "Uebergabe", planned: 2, actual: 2 }
      ]
    },
    reflection: { text: "", fields: { ziel: "", lessons: "", ausblick: "" } },
    attachments: { items: [] }
  },
  ui: {
    currentBlock: "summary",
    showExample: false,
    darkMode: false,
    pendingExport: null,
    anonConfirmed: false,
    guidedMode: true,
    stepIndex: 0
  },
  backup: {
    last: {}
  }
};

let state = cloneState(DEFAULT_STATE);

const els = {
  title: document.getElementById("project-title"),
  company: document.getElementById("project-company"),
  department: document.getElementById("project-department"),
  contact: document.getElementById("project-contact"),
  context: document.getElementById("project-context"),
  period: document.getElementById("project-period"),
  region: document.getElementById("project-region"),
  profession: document.getElementById("project-profession"),
  hours: document.getElementById("project-hours"),
  wizardCard: document.getElementById("wizard-card"),
  wizardStep: document.getElementById("wizard-step"),
  wizardTitle: document.getElementById("wizard-title"),
  wizardDesc: document.getElementById("wizard-desc"),
  wizardHint: document.getElementById("wizard-hint"),
  wizardBody: document.getElementById("wizard-body"),
  wizardPrev: document.getElementById("wizard-prev"),
  wizardNext: document.getElementById("wizard-next"),
  toggleGuided: document.getElementById("toggle-guided"),
  restartWizard: document.getElementById("restart-wizard"),
  blockList: document.getElementById("block-list"),
  blockTitle: document.getElementById("block-title"),
  blockSubtitle: document.getElementById("block-subtitle"),
  blockForm: document.getElementById("block-form"),
  preview: document.getElementById("preview"),
  progressBar: document.getElementById("progress-bar"),
  progressText: document.getElementById("progress-text"),
  missingList: document.getElementById("missing-list"),
  pageEstimate: document.getElementById("page-estimate"),
  toggleExample: document.getElementById("toggle-example"),
  addAttachment: document.getElementById("add-attachment"),
  imageUpload: document.getElementById("image-upload"),
  importButton: document.getElementById("import-json"),
  exportPdf: document.getElementById("export-pdf"),
  exportDocx: document.getElementById("export-docx"),
  exportJson: document.getElementById("export-json"),
  importFile: document.getElementById("import-file"),
  toggleTheme: document.getElementById("toggle-theme"),
  saveNow: document.getElementById("save-now"),
  openBackups: document.getElementById("open-backups"),
  saveStatus: document.getElementById("save-status"),
  openSettings: document.getElementById("open-settings"),
  settingsDialog: document.getElementById("settings-dialog"),
  saveSettings: document.getElementById("save-settings"),
  closeSettings: document.getElementById("close-settings"),
  backupsDialog: document.getElementById("backups-dialog"),
  backupsList: document.getElementById("backups-list"),
  closeBackups: document.getElementById("close-backups"),
  aiEnabled: document.getElementById("ai-enabled"),
  aiProvider: document.getElementById("ai-provider"),
  aiModel: document.getElementById("ai-model"),
  aiEndpoint: document.getElementById("ai-endpoint"),
  aiKey: document.getElementById("ai-key"),
  aiOptIn: document.getElementById("ai-optin"),
  aiBox: document.getElementById("ai-box"),
  aiStatus: document.getElementById("ai-status"),
  aiTips: document.getElementById("ai-tips"),
  exportDialog: document.getElementById("export-dialog"),
  exportWarnings: document.getElementById("export-warnings"),
  anonConfirm: document.getElementById("anon-confirm"),
  cancelExport: document.getElementById("cancel-export"),
  confirmExport: document.getElementById("confirm-export")
};

const saveState = debounce(async () => {
  state.meta.updatedAt = new Date().toISOString();
  await localforage.setItem(STORAGE_KEY, state);
  updateSaveStatus();
}, 400);

async function saveStateImmediate() {
  state.meta.updatedAt = new Date().toISOString();
  await localforage.setItem(STORAGE_KEY, state);
  updateSaveStatus();
}

function updateSaveStatus() {
  if (!els.saveStatus) return;
  const ts = state.meta.updatedAt ? new Date(state.meta.updatedAt) : null;
  els.saveStatus.textContent = ts ? `Gespeichert: ${ts.toLocaleString("de-DE")}` : "Nicht gespeichert";
}

function cloneState(obj) {
  if (typeof structuredClone === "function") {
    return structuredClone(obj);
  }
  return JSON.parse(JSON.stringify(obj));
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

async function loadState() {
  const stored = await localforage.getItem(STORAGE_KEY);
  if (stored) {
    state = mergeState(cloneState(DEFAULT_STATE), stored);
  }
}

function mergeState(target, source) {
  if (!source || typeof source !== "object") return target;
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
      target[key] = mergeState(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.ui.darkMode ? "dark" : "light");
}

function backupKey(minutes) {
  return `backup_${minutes}m`;
}

async function maybeCreateBackups() {
  const now = Date.now();
  if (!state.backup) state.backup = { last: {} };
  if (!state.backup.last) state.backup.last = {};
  const smallest = Math.min(...BACKUP_INTERVALS_MIN);

  for (const minutes of BACKUP_INTERVALS_MIN) {
    const lastIso = state.backup.last[minutes];
    const lastMs = lastIso ? Date.parse(lastIso) : 0;
    if (!lastIso && minutes !== smallest) {
      // Seed "last" timestamps so we don't write 12 full snapshots at once.
      state.backup.last[minutes] = new Date(now).toISOString();
      continue;
    }
    if (!lastMs || now - lastMs >= minutes * 60 * 1000) {
      const snapshot = cloneState(state);
      await localforage.setItem(backupKey(minutes), {
        intervalMinutes: minutes,
        savedAt: new Date(now).toISOString(),
        data: snapshot
      });
      state.backup.last[minutes] = new Date(now).toISOString();
    }
  }
  await localforage.setItem(STORAGE_KEY, state);
  updateSaveStatus();
}

let isPerformingSave = false;
async function performSave() {
  if (isPerformingSave) return;
  isPerformingSave = true;
  try {
    await saveStateImmediate();
    await maybeCreateBackups();
  } finally {
    isPerformingSave = false;
  }
}

let metaBindingsAttached = false;
function initMetaBindings() {
  els.title.value = state.meta.title;
  els.company.value = state.meta.company;
  els.department.value = state.meta.department;
  els.contact.value = state.meta.contact;
  els.context.value = state.meta.context;
  els.period.value = state.meta.period;
  els.region.value = state.meta.region;
  els.profession.value = state.meta.profession;
  els.hours.value = state.meta.targetHours;

  if (metaBindingsAttached) return;
  metaBindingsAttached = true;

  els.title.addEventListener("input", (e) => {
    state.meta.title = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.company.addEventListener("input", (e) => {
    state.meta.company = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.department.addEventListener("input", (e) => {
    state.meta.department = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.contact.addEventListener("input", (e) => {
    state.meta.contact = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.context.addEventListener("input", (e) => {
    state.meta.context = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.period.addEventListener("input", (e) => {
    state.meta.period = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.region.addEventListener("input", (e) => {
    state.meta.region = e.target.value;
    renderPreview();
    refreshSetupStep();
    saveState();
  });
  els.profession.addEventListener("change", (e) => {
    state.meta.profession = e.target.value;
    renderBlockForm();
    renderPreview();
    renderBlockList();
    renderWizard();
    refreshSetupStep();
    saveState();
  });
  els.hours.addEventListener("input", (e) => {
    state.meta.targetHours = Number(e.target.value || 0);
    renderPreview();
    updateTimeTotals();
    refreshSetupStep();
    saveState();
  });
}
function renderBlockList() {
  els.blockList.innerHTML = "";
  const { completed, total } = getProgress();
  els.progressBar.style.width = total ? `${(completed / total) * 100}%` : "0%";
  els.progressText.textContent = `${completed} von ${total} Pflichtfragen erledigt`;

  const missing = getMissingStepTitles();
  els.missingList.textContent = missing.length ? `Fehlt noch: ${missing.join(", ")}` : "Alles vollstaendig";

  BLOCKS.forEach((block) => {
    const item = document.createElement("div");
    item.className = `block-item ${state.ui.currentBlock === block.id ? "active" : ""}`;
    item.innerHTML = `
      <div class="title">${block.title}</div>
      <div class="small">${block.subtitle}</div>
      <div class="badge">${getBlockStatus(block.id)}</div>
    `;
    item.addEventListener("click", () => {
      state.ui.currentBlock = block.id;
      if (state.ui.guidedMode) {
        const idx = stepIndexFromBlockId(block.id);
        if (idx >= 0) state.ui.stepIndex = idx;
      }
      renderWizard();
      renderBlockForm();
      renderBlockList();
      renderPreview();
    });
    els.blockList.appendChild(item);
  });
}

function getBlockStatus(blockId) {
  return isBlockComplete(blockId) ? "Fertig" : "Offen";
}

function isBlockComplete(blockId) {
  const data = state.blocks[blockId];
  if (!data) return false;
  const block = BLOCKS.find((b) => b.id === blockId);
  switch (blockId) {
    case "requirements":
      return Boolean(data.must.trim()) && Boolean(data.can.trim());
    case "economics":
      return (
        data.rows.some((row) => row.label.trim()) &&
        Boolean(String(data.makeOrBuy || "").trim()) &&
        Boolean(String(data.notes || "").trim()) &&
        Boolean(String(data.amortizationMonths || "").trim())
      );
    case "time_compare":
      return data.rows.some((row) => Number(row.planned) > 0 || Number(row.actual) > 0);
    case "attachments":
      return true;
    default:
      if (block && block.type === "text" && Array.isArray(block.fields) && block.fields.length) {
        const fields = data.fields || {};
        const requiredFields = block.fields.filter((f) => f.required !== false);
        const ok = requiredFields.every((f) => Boolean(String(fields[f.id] || "").trim()));
        return ok || Boolean(String(data.text || "").trim()); // legacy support
      }
      return Boolean(String(data.text || "").trim());
  }
}

function getProgress() {
  const requiredSteps = WIZARD_STEPS.filter((s) => s.required && s.kind !== "setup" && s.kind !== "finish");
  const total = requiredSteps.length;
  const completed = requiredSteps.filter((s) => validateWizardStep(s).status !== "block").length;
  return { completed, total };
}

function getMissingBlocks() {
  return BLOCKS.filter((block) => block.required && !isBlockComplete(block.id)).map((block) => block.title);
}

function getMissingStepTitles(limit = 8) {
  const requiredSteps = WIZARD_STEPS.filter((s) => s.required && s.kind !== "setup" && s.kind !== "finish");
  const missing = requiredSteps.filter((s) => validateWizardStep(s).status === "block").map((s) => s.title);
  if (missing.length <= limit) return missing;
  return [...missing.slice(0, limit), `... (+${missing.length - limit} weitere)`];
}

function stepIndexFromBlockId(blockId) {
  const idx = WIZARD_STEPS.findIndex((step) => step.blockId === blockId || step.id === blockId);
  return idx >= 0 ? idx : 0;
}

function getSetupMissing() {
  const missing = [];
  if (!state.meta.title.trim()) missing.push("Projekttitel");
  if (!state.meta.company.trim()) missing.push("Betrieb");
  if (!state.meta.period.trim()) missing.push("Zeitraum");
  if (!state.meta.profession) missing.push("Beruf");
  return missing;
}

function isSetupComplete() {
  return getSetupMissing().length === 0;
}

function getCurrentWizardStep() {
  const total = WIZARD_STEPS.length;
  const index = Math.max(0, Math.min(state.ui.stepIndex, Math.max(0, total - 1)));
  state.ui.stepIndex = index;
  return WIZARD_STEPS[index];
}

function fieldDomId(blockId, fieldId) {
  return `field_${blockId}_${fieldId}`;
}

function getStepValue(step) {
  if (!step) return "";
  if (step.kind === "field") return String(state.blocks?.[step.blockId]?.fields?.[step.fieldId] || "");
  if (step.kind === "requirements") return String(state.blocks.requirements?.[step.fieldId] || "");
  if (step.kind === "economics") {
    if (step.fieldId) return String(state.blocks.economics?.[step.fieldId] || "");
    return "";
  }
  return "";
}

function setStepValue(step, value) {
  if (!step) return;
  if (step.kind === "field") {
    if (!state.blocks[step.blockId].fields) state.blocks[step.blockId].fields = {};
    state.blocks[step.blockId].fields[step.fieldId] = value;
    return;
  }
  if (step.kind === "requirements") {
    state.blocks.requirements[step.fieldId] = value;
    return;
  }
  if (step.kind === "economics" && step.fieldId) {
    state.blocks.economics[step.fieldId] = value;
  }
}

function countBulletLines(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.filter((l) => l.startsWith("-") || l.startsWith("*")).length;
}

function validateWizardStep(step) {
  if (!step) return { status: "ok", message: "" };

  if (step.kind === "setup") {
    const missing = getSetupMissing();
    if (missing.length) return { status: "block", message: `Bitte zuerst ausfuellen: ${missing.join(", ")}.` };
    return { status: "ok", message: "Setup ist vollstaendig. Weiter geht's." };
  }

  if (step.kind === "finish") {
    const missingBlocks = getMissingBlocks();
    if (missingBlocks.length) {
      return {
        status: "warn",
        message: `Noch offen: ${missingBlocks.join(", ")}. Du kannst exportieren, aber fuer eine sehr gute Note sollte alles vollstaendig sein.`
      };
    }
    return { status: "ok", message: "Alles wirkt vollstaendig. Letzter Check: Anonymisierung und Platzhalter." };
  }

  if (step.kind === "economics" && step.id === "economics.rows") {
    const hasAnyRow = state.blocks.economics.rows.some((r) => String(r.label || "").trim());
    if (!hasAnyRow) return { status: "block", message: "Bitte mindestens eine Kostenposition benennen (Position + Kosten)." };
    return { status: "ok", message: "Kosten erfasst. Weiter mit Make-or-Buy." };
  }

  if (step.kind === "time_compare") return { status: "ok", message: "" };
  if (step.kind === "attachments") return { status: "ok", message: "" };

  const value = getStepValue(step);
  const trimmed = value.trim();
  if (step.required && !trimmed) return { status: "block", message: "Bitte diese Leitfrage beantworten (nicht leer lassen)." };

  const minChars = Number(step.minChars || 0);
  if (step.required && minChars > 0 && trimmed.length < minChars) {
    return { status: "block", message: `Bitte etwas ausfuehrlicher: mindestens ${minChars} Zeichen (aktuell ${trimmed.length}).` };
  }

  if (step.kind === "requirements") {
    const count = countBulletLines(trimmed);
    const requiredCount = step.fieldId === "must" ? 5 : 2;
    if (count < requiredCount) {
      return {
        status: "block",
        message: `Bitte als Liste mit '- ' formulieren: mind. ${requiredCount} Punkte (aktuell ${count}).`
      };
    }
  }

  return { status: "ok", message: "" };
}

function focusWizardTarget(step) {
  if (!step || !state.ui.guidedMode) return;
  let el = null;

  if (step.kind === "field") el = document.getElementById(fieldDomId(step.blockId, step.fieldId));
  if (step.kind === "requirements") el = document.getElementById(step.fieldId === "must" ? "req-must" : "req-can");
  if (step.kind === "economics") {
    if (step.fieldId === "makeOrBuy") el = document.getElementById("economics-makeorbuy");
    if (step.fieldId === "notes") el = document.getElementById("economics-notes");
    if (step.fieldId === "amortizationMonths") el = document.getElementById("economics-amort");
  }

  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (typeof el.focus === "function") el.focus();
}

function renderWizard() {
  const total = WIZARD_STEPS.length;
  const step = getCurrentWizardStep();
  const index = state.ui.stepIndex;

  els.wizardStep.textContent = `Schritt ${index + 1}/${total}`;
  els.wizardTitle.textContent = step?.title || "Leitfaden";
  els.wizardDesc.textContent = step?.desc || "";
  els.wizardHint.textContent = step?.hint || "";
  els.toggleGuided.textContent = `Guided Mode: ${state.ui.guidedMode ? "An" : "Aus"}`;
  els.wizardPrev.disabled = index === 0;

  if (!els.wizardBody) return;
  els.wizardBody.innerHTML = "";

  if (!state.ui.guidedMode) {
    els.wizardDesc.textContent = "Aktiviere den Guided Mode, um Schritt fuer Schritt gefuehrt zu werden.";
    els.wizardHint.textContent = "Du kannst jederzeit umschalten.";
    els.wizardPrev.disabled = true;
    els.wizardNext.disabled = true;
    return;
  }

  const validation = validateWizardStep(step);
  els.wizardNext.textContent = index === total - 1 ? "Fertig" : "Weiter";
  els.wizardNext.disabled = validation.status === "block";

  if (step && step.kind !== "setup" && step.kind !== "finish" && step.blockId) {
    state.ui.currentBlock = step.blockId;
  }

  const tools = document.createElement("div");
  tools.className = "wizard-tools";
  if (step?.kind !== "setup" && step?.kind !== "finish") {
    const jumpBtn = document.createElement("button");
    jumpBtn.className = "ghost";
    jumpBtn.type = "button";
    jumpBtn.textContent = "Zum Feld springen";
    jumpBtn.addEventListener("click", () => focusWizardTarget(step));
    tools.appendChild(jumpBtn);
  }

  if (step?.template && (step.kind === "field" || step.kind === "requirements" || step.kind === "economics")) {
    const tplBtn = document.createElement("button");
    tplBtn.className = "ghost";
    tplBtn.type = "button";
    tplBtn.textContent = "Vorlage einsetzen";
    tplBtn.addEventListener("click", () => {
      const existing = getStepValue(step).trim();
      if (existing && !confirm("Dieses Feld hat bereits Inhalt. Vorlage trotzdem einsetzen (ueberschreibt)?")) return;
      setStepValue(step, step.template);
      renderBlockForm();
      renderPreview();
      renderBlockList();
      renderAiTips();
      saveState();
      setTimeout(() => focusWizardTarget(step), 50);
      renderWizard();
    });
    tools.appendChild(tplBtn);
  }

  const exampleBtn = document.createElement("button");
  exampleBtn.className = "ghost";
  exampleBtn.type = "button";
  exampleBtn.textContent = state.ui.showExample ? "Beispiele aus" : "Beispiele an";
  exampleBtn.addEventListener("click", () => {
    state.ui.showExample = !state.ui.showExample;
    renderBlockForm();
    renderWizard();
    saveState();
  });
  tools.appendChild(exampleBtn);
  els.wizardBody.appendChild(tools);

  if (Array.isArray(step?.checklist) && step.checklist.length) {
    const list = document.createElement("ul");
    list.className = "wizard-checklist";
    step.checklist.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
    els.wizardBody.appendChild(list);
  }

  if (step?.kind === "finish") {
    const box = document.createElement("div");
    box.className = "wizard-validation";
    box.innerHTML = `
      <div class="small"><strong>Status:</strong> ${escapeHtml(validation.message || "")}</div>
      <div class="small">Export: Nutze oben die Buttons (PDF/DOCX/JSON). Vor Export bitte anonymisieren.</div>
    `;
    els.wizardBody.appendChild(box);
  } else {
    const value = getStepValue(step);
    const min = Number(step?.minChars || 0);
    const box = document.createElement("div");
    box.className = `wizard-validation ${validation.status}`;
    const parts = [];
    if (validation.message) parts.push(`<div class="small"><strong>Check:</strong> ${escapeHtml(validation.message)}</div>`);
    if (value) parts.push(`<div class="small">Zeichen: ${value.trim().length}${min ? ` / min. ${min}` : ""}</div>`);
    box.innerHTML = parts.join("");
    els.wizardBody.appendChild(box);
  }
}

function gotoStep(index) {
  state.ui.stepIndex = Math.max(0, Math.min(index, WIZARD_STEPS.length - 1));
  renderWizard();
  renderBlockForm();
  renderBlockList();
  renderPreview();
  saveState();
  setTimeout(() => focusWizardTarget(getCurrentWizardStep()), 80);
}

function refreshSetupStep() {
  if (state.ui.guidedMode && getCurrentWizardStep()?.kind === "setup") {
    renderWizard();
    renderBlockForm();
  }
}

function renderBlockForm() {
  const currentStep = getCurrentWizardStep();
  if (state.ui.guidedMode && currentStep && currentStep.kind === "setup") {
    els.blockTitle.textContent = "Projekt-Setup";
    els.blockSubtitle.textContent = "Trage die Basisdaten links ein.";
    els.blockForm.innerHTML = "";
    els.toggleExample.disabled = true;
    els.addAttachment.style.display = "none";

    const missing = getSetupMissing();
    const info = document.createElement("div");
    info.className = "tip-box";
    info.textContent = missing.length
      ? `Bitte ausfuellen: ${missing.join(", ")}.`
      : "Setup vollständig. Klicke auf Weiter.";
    els.blockForm.appendChild(info);
    renderAiTips();
    return;
  }

  const block = BLOCKS.find((b) => b.id === state.ui.currentBlock) || BLOCKS[0];
  state.ui.currentBlock = block.id;
  els.blockTitle.textContent = block.title;
  els.blockSubtitle.textContent = block.subtitle;
  els.blockForm.innerHTML = "";

  els.toggleExample.textContent = state.ui.showExample ? "Beispiel ausblenden" : "Beispiel einblenden";
  els.toggleExample.disabled = false;
  els.addAttachment.style.display = block.id === "attachments" ? "inline-flex" : "none";

  const hint = document.createElement("div");
  hint.className = "tip-box";
  hint.textContent = block.hint;
  els.blockForm.appendChild(hint);

  if (block.type === "text") {
    const data = state.blocks[block.id];
    const hasFields = Array.isArray(block.fields) && block.fields.length;

    if (hasFields) {
      if (!data.fields) data.fields = {};

      const guidedStep = getCurrentWizardStep();
      const guidedFieldId =
        state.ui.guidedMode && guidedStep?.kind === "field" && guidedStep.blockId === block.id ? guidedStep.fieldId : null;

      block.fields.forEach((f) => {
        if (data.fields[f.id] === undefined) data.fields[f.id] = "";

        const checklistHtml =
          Array.isArray(f.checklist) && f.checklist.length
            ? `<ul class="field-checklist">${f.checklist.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`
            : "";
        const hintHtml = f.hint ? `<div class="small"><strong>So schreibst du es:</strong> ${escapeHtml(f.hint)}</div>` : "";

        const wrap = document.createElement("div");
        wrap.className = `field guided-field ${guidedFieldId === f.id ? "is-current" : ""}`;
        wrap.innerHTML = `
          <label>${escapeHtml(f.label)}</label>
          <div class="small">${escapeHtml(f.question || "")}</div>
          ${hintHtml}
          ${checklistHtml}
          <textarea id="${fieldDomId(block.id, f.id)}" placeholder="Tipp: Nutze 'Vorlage einsetzen' fuer einen perfekten Start."></textarea>
          <div class="field-actions">
            <button class="ghost" type="button" data-template="${escapeHtml(block.id)}.${escapeHtml(f.id)}">Vorlage einsetzen</button>
            <button class="ghost" type="button" data-ai-field="${escapeHtml(block.id)}.${escapeHtml(f.id)}">KI-Tipp</button>
          </div>
          <div class="small field-meta" data-meta="${escapeHtml(block.id)}.${escapeHtml(f.id)}"></div>
          <div class="small example">${getExample(block, f.id)}</div>
        `;
        els.blockForm.appendChild(wrap);

        const textarea = wrap.querySelector("textarea");
        textarea.value = String(data.fields[f.id] || "");
        textarea.addEventListener("input", (e) => {
          data.fields[f.id] = e.target.value;
          const lenNow = String(e.target.value || "").trim().length;
          meta.textContent = min ? `Zeichen: ${lenNow} / min. ${min}` : `Zeichen: ${lenNow}`;
          renderPreview();
          renderBlockList();
          renderAiTips();
          saveState();
          renderWizard();
        });

        const meta = wrap.querySelector(".field-meta");
        const min = Number(f.minChars || 0);
        const len = textarea.value.trim().length;
        meta.textContent = min ? `Zeichen: ${len} / min. ${min}` : `Zeichen: ${len}`;
      });

      const free = document.createElement("div");
      free.className = "field";
      free.innerHTML = `
        <label>Freitext (optional)</label>
        <div class="small">Wenn du lieber frei schreiben willst: dieses Feld bleibt moeglich. Der Export nutzt Leitfragen (wenn ausgefuellt) oder sonst diesen Freitext.</div>
        <textarea id="block-text"></textarea>
        <div class="small">${getExample(block)}</div>
        <button class="ghost" type="button" data-ai-field="${block.id}.text">KI-Tipp</button>
      `;
      els.blockForm.appendChild(free);
      const freeText = free.querySelector("textarea");
      freeText.value = String(data.text || "");
      freeText.addEventListener("input", (e) => {
        data.text = e.target.value;
        renderPreview();
        renderBlockList();
        renderAiTips();
        saveState();
      });

      els.blockForm.querySelectorAll("[data-template]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const key = e.currentTarget.getAttribute("data-template");
          const [bId, fId] = String(key || "").split(".");
          const b = BLOCKS.find((x) => x.id === bId);
          const fieldDef = b?.fields?.find((x) => x.id === fId);
          if (!b || !fieldDef) return;
          const step = { kind: "field", blockId: bId, fieldId: fId };
          const existing = getStepValue(step).trim();
          if (existing && !confirm("Dieses Feld hat bereits Inhalt. Vorlage trotzdem einsetzen (ueberschreibt)?")) return;
          setStepValue(step, fieldDef.template || "");
          renderBlockForm();
          renderPreview();
          renderBlockList();
          saveState();
          setTimeout(() => focusWizardTarget(step), 50);
          renderWizard();
        });
      });
    } else {
      const field = document.createElement("div");
      field.className = "field";
      field.innerHTML = `
        <label>${block.title}</label>
        <textarea id="block-text"></textarea>
        <div class="small">${getExample(block)}</div>
        <button class="ghost" type="button" data-ai-field="${block.id}.text">KI-Tipp</button>
      `;
      els.blockForm.appendChild(field);
      const textarea = field.querySelector("textarea");
      textarea.value = data.text;
      textarea.addEventListener("input", (e) => {
        data.text = e.target.value;
        renderPreview();
        renderBlockList();
        renderAiTips();
        saveState();
      });
    }
  }

  if (block.type === "requirements") {
    const mustField = document.createElement("div");
    mustField.className = "field";
    mustField.innerHTML = `
      <label>MUSS-Anforderungen</label>
      <div class="small">Formuliere testbar (ja/nein). Jede Zeile eine Anforderung, am besten mit "- ".</div>
      <textarea id="req-must"></textarea>
      <div class="field-actions">
        <button class="ghost" type="button" data-req-template="must">Vorlage einsetzen</button>
        <button class="ghost" type="button" data-ai-field="requirements.must">KI-Tipp</button>
      </div>
      <div class="small">${getExample(block)}</div>
    `;
    const canField = document.createElement("div");
    canField.className = "field";
    canField.innerHTML = `
      <label>KANN-Anforderungen</label>
      <textarea id="req-can"></textarea>
      <div class="field-actions">
        <button class="ghost" type="button" data-req-template="can">Vorlage einsetzen</button>
        <button class="ghost" type="button" data-ai-field="requirements.can">KI-Tipp</button>
      </div>
    `;
    els.blockForm.appendChild(mustField);
    els.blockForm.appendChild(canField);

    const must = mustField.querySelector("textarea");
    const can = canField.querySelector("textarea");
    must.value = state.blocks.requirements.must;
    can.value = state.blocks.requirements.can;
    must.addEventListener("input", (e) => {
      state.blocks.requirements.must = e.target.value;
      renderPreview();
      renderBlockList();
      renderAiTips();
      saveState();
      renderWizard();
    });
    can.addEventListener("input", (e) => {
      state.blocks.requirements.can = e.target.value;
      renderPreview();
      renderBlockList();
      renderAiTips();
      saveState();
      renderWizard();
    });

    els.blockForm.querySelectorAll("[data-req-template]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const which = e.currentTarget.getAttribute("data-req-template");
        const step = { kind: "requirements", fieldId: which };
        const wizard = WIZARD_STEPS.find((s) => s.kind === "requirements" && s.fieldId === which);
        const tpl = wizard?.template || "";
        const existing = getStepValue(step).trim();
        if (existing && !confirm("Dieses Feld hat bereits Inhalt. Vorlage trotzdem einsetzen (ueberschreibt)?")) return;
        setStepValue(step, tpl);
        renderBlockForm();
        renderPreview();
        renderBlockList();
        saveState();
        setTimeout(() => focusWizardTarget(step), 50);
        renderWizard();
      });
    });
  }

  if (block.type === "economics") {
    const table = document.createElement("table");
    table.className = "table";
    table.innerHTML = `
      <thead>
        <tr><th>Position</th><th>Kosten (EUR)</th><th></th></tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    state.blocks.economics.rows.forEach((row, index) => {
      tbody.appendChild(renderCostRow(row, index));
    });
    const addRow = document.createElement("button");
    addRow.textContent = "Position hinzufuegen";
    addRow.className = "ghost";
    addRow.type = "button";
    addRow.addEventListener("click", () => {
      state.blocks.economics.rows.push({ label: "", cost: 0 });
      renderBlockForm();
      renderPreview();
      renderBlockList();
      saveState();
      renderWizard();
    });

    const totals = document.createElement("div");
    totals.className = "small";
    totals.id = "economics-total";
    totals.textContent = `Gesamtkosten: ${formatCurrency(sumEconomics())}`;

    const notesField = document.createElement("div");
    notesField.className = "field";
    notesField.innerHTML = `
      <label>Begruendung / Nutzen</label>
      <textarea id="economics-notes"></textarea>
      <button class="ghost" type="button" data-ai-field="economics.notes">KI-Tipp</button>
    `;

    const makeOrBuyField = document.createElement("div");
    makeOrBuyField.className = "field";
    makeOrBuyField.innerHTML = `
      <label>Make-or-Buy Vergleich</label>
      <div class="small">Vergleiche kurz: Eigenleistung vs. Kaufen (SaaS/Produkt). Nenne 2 Optionen + Kriterien + Entscheidung.</div>
      <textarea id="economics-makeorbuy"></textarea>
      <button class="ghost" type="button" data-ai-field="economics.makeOrBuy">KI-Tipp</button>
    `;

    const amortField = document.createElement("div");
    amortField.className = "field";
    amortField.innerHTML = `
      <label>Amortisation</label>
      <div class="small">Beispiel: "6 Monate" oder "nicht berechenbar, da ...".</div>
      <input id="economics-amort" type="text" placeholder="z. B. 6 Monate" />
    `;

    els.blockForm.appendChild(table);
    els.blockForm.appendChild(addRow);
    els.blockForm.appendChild(totals);
    els.blockForm.appendChild(makeOrBuyField);
    els.blockForm.appendChild(notesField);
    els.blockForm.appendChild(amortField);

    const makeOrBuy = makeOrBuyField.querySelector("textarea");
    makeOrBuy.value = String(state.blocks.economics.makeOrBuy || "");
    makeOrBuy.addEventListener("input", (e) => {
      state.blocks.economics.makeOrBuy = e.target.value;
      renderPreview();
      renderBlockList();
      renderAiTips();
      saveState();
      renderWizard();
    });

    const notes = notesField.querySelector("textarea");
    notes.value = state.blocks.economics.notes;
    notes.addEventListener("input", (e) => {
      state.blocks.economics.notes = e.target.value;
      renderPreview();
      renderBlockList();
      renderAiTips();
      saveState();
      renderWizard();
    });

    const amort = amortField.querySelector("input");
    amort.value = String(state.blocks.economics.amortizationMonths || "");
    amort.addEventListener("input", (e) => {
      state.blocks.economics.amortizationMonths = e.target.value;
      renderPreview();
      renderBlockList();
      saveState();
      renderWizard();
    });
  }

  if (block.type === "time_compare") {
    const table = document.createElement("table");
    table.className = "table";
    table.innerHTML = `
      <thead>
        <tr><th>Phase</th><th>Plan (Std)</th><th>Ist (Std)</th><th></th></tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    state.blocks.time_compare.rows.forEach((row, index) => {
      tbody.appendChild(renderTimeRow(row, index));
    });
    const addRow = document.createElement("button");
    addRow.textContent = "Phase hinzufuegen";
    addRow.className = "ghost";
    addRow.type = "button";
    addRow.addEventListener("click", () => {
      state.blocks.time_compare.rows.push({ phase: "", planned: 0, actual: 0 });
      renderBlockForm();
      renderPreview();
      renderBlockList();
      saveState();
      renderWizard();
    });
    const totals = document.createElement("div");
    const { totalPlanned, totalActual } = sumTime();
    totals.className = "small";
    totals.id = "time-total";
    totals.textContent = `Summe Plan: ${totalPlanned} Std · Summe Ist: ${totalActual} Std (Ziel: ${state.meta.targetHours} Std)`;

    els.blockForm.appendChild(table);
    els.blockForm.appendChild(addRow);
    els.blockForm.appendChild(totals);
  }

  if (block.type === "attachments") {
    const list = document.createElement("div");
    list.className = "field";
    if (!state.blocks.attachments.items.length) {
      list.innerHTML = "<div class=\"small\">Noch keine Anlagen. Klicke auf Bild hinzufuegen.</div>";
    }
    state.blocks.attachments.items.forEach((item, index) => {
      const container = document.createElement("div");
      container.className = "card";
      container.innerHTML = `
        <img src="${item.dataUrl}" alt="${item.name}" />
        <div class="field">
          <label>Beschreibung</label>
          <input type="text" data-attachment="${index}" value="${escapeHtml(item.description || "")}" />
        </div>
        <button class="ghost" type="button" data-remove="${index}">Entfernen</button>
      `;
      list.appendChild(container);
    });
    els.blockForm.appendChild(list);

    list.querySelectorAll("input[data-attachment]").forEach((input) => {
      input.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.attachment);
        state.blocks.attachments.items[idx].description = e.target.value;
        renderPreview();
        saveState();
        renderWizard();
      });
    });
    list.querySelectorAll("button[data-remove]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number(e.target.dataset.remove);
        state.blocks.attachments.items.splice(idx, 1);
        renderBlockForm();
        renderPreview();
        renderBlockList();
        saveState();
        renderWizard();
      });
    });
  }

  attachAiHandlers();
  renderAiTips();
}

function renderCostRow(row, index) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td><input type="text" value="${escapeHtml(row.label)}" data-cost-label="${index}" /></td>
    <td><input type="number" min="0" value="${row.cost}" data-cost-value="${index}" /></td>
    <td><button class="ghost" type="button" data-cost-remove="${index}">X</button></td>
  `;

  tr.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.costLabel || e.target.dataset.costValue);
      if (e.target.dataset.costLabel !== undefined) {
        state.blocks.economics.rows[idx].label = e.target.value;
      } else {
        state.blocks.economics.rows[idx].cost = Number(e.target.value || 0);
      }
      updateEconomicsTotals();
      renderPreview();
      renderBlockList();
      saveState();
      renderWizard();
    });
  });

  const removeBtn = tr.querySelector("button[data-cost-remove]");
  removeBtn.addEventListener("click", (e) => {
    const idx = Number(e.target.dataset.costRemove);
    state.blocks.economics.rows.splice(idx, 1);
    updateEconomicsTotals();
    renderPreview();
    renderBlockList();
    saveState();
    renderWizard();
  });
  return tr;
}

function renderTimeRow(row, index) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td><input type="text" value="${escapeHtml(row.phase)}" data-time-phase="${index}" /></td>
    <td><input type="number" min="0" value="${row.planned}" data-time-planned="${index}" /></td>
    <td><input type="number" min="0" value="${row.actual}" data-time-actual="${index}" /></td>
    <td><button class="ghost" type="button" data-time-remove="${index}">X</button></td>
  `;

  tr.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.timePhase || e.target.dataset.timePlanned || e.target.dataset.timeActual);
      if (e.target.dataset.timePhase !== undefined) {
        state.blocks.time_compare.rows[idx].phase = e.target.value;
      } else if (e.target.dataset.timePlanned !== undefined) {
        state.blocks.time_compare.rows[idx].planned = Number(e.target.value || 0);
      } else {
        state.blocks.time_compare.rows[idx].actual = Number(e.target.value || 0);
      }
      updateTimeTotals();
      renderPreview();
      renderBlockList();
      saveState();
      renderWizard();
    });
  });

  const removeBtn = tr.querySelector("button[data-time-remove]");
  removeBtn.addEventListener("click", (e) => {
    const idx = Number(e.target.dataset.timeRemove);
    state.blocks.time_compare.rows.splice(idx, 1);
    updateTimeTotals();
    renderPreview();
    renderBlockList();
    saveState();
    renderWizard();
  });
  return tr;
}

function getExample(block, fieldId = null) {
  if (!state.ui.showExample) return "";
  let example = "";
  if (fieldId && Array.isArray(block.fields)) {
    const field = block.fields.find((f) => f.id === fieldId);
    example = field?.examples?.[state.meta.profession] || "";
  }
  if (!example) example = block.examples?.[state.meta.profession] || "";
  const safe = escapeHtml(example);
  return safe ? `Beispiel: ${safe}` : "";
}
function renderPreview() {
  const sections = [];
  const metaParts = [
    state.meta.title || "Projekt (Titel fehlt)",
    state.meta.company && `Betrieb: ${state.meta.company}`,
    state.meta.department && `Abteilung: ${state.meta.department}`,
    state.meta.contact && `Ansprechpartner: ${state.meta.contact}`,
    state.meta.context && `Umfeld: ${state.meta.context}`,
    state.meta.period && `Zeitraum: ${state.meta.period}`,
    state.meta.region && `IHK: ${state.meta.region}`,
    `Beruf: ${professionLabel(state.meta.profession)}`
  ].filter(Boolean);

  sections.push(`<h2>${escapeHtml(state.meta.title || "Projektdokumentation")}</h2>`);
  sections.push(`<p>${metaParts.map(escapeHtml).join(" · ")}</p>`);

  BLOCKS.forEach((block) => {
    sections.push(`<h3>${escapeHtml(block.title)}</h3>`);
    sections.push(renderBlockContent(block.id));
  });

  els.preview.innerHTML = sections.join("\n");
  updatePageEstimate();
}

function renderBlockContent(blockId) {
  const data = state.blocks[blockId];
  if (!data) return "<p class=\"small\">Keine Daten</p>";
  const block = BLOCKS.find((b) => b.id === blockId);

  const getTextMarkdown = () => {
    if (block && block.type === "text" && Array.isArray(block.fields) && block.fields.length) {
      const fields = data.fields || {};
      const any = block.fields.some((f) => String(fields[f.id] || "").trim());
      if (any) {
        const parts = [];
        block.fields.forEach((f) => {
          const val = String(fields[f.id] || "").trim();
          if (!val) return;
          parts.push(`**${f.label}**\n\n${val}\n`);
        });
        return parts.join("\n");
      }
    }
    return String(data.text || "");
  };

  switch (blockId) {
    case "requirements":
      return `
        <div><strong>MUSS:</strong></div>
        ${markdownToHtml(data.must)}
        <div><strong>KANN:</strong></div>
        ${markdownToHtml(data.can)}
      `;
    case "economics":
      return `
        ${renderEconomicsTable()}
        ${data.amortizationMonths ? `<p><strong>Amortisation:</strong> ${escapeHtml(String(data.amortizationMonths))}</p>` : ""}
        ${data.makeOrBuy ? `<div><strong>Make-or-Buy:</strong></div>${markdownToHtml(String(data.makeOrBuy))}` : ""}
        ${data.notes ? `${markdownToHtml(data.notes)}` : ""}
      `;
    case "time_compare":
      return renderTimeTable();
    case "attachments":
      return renderAttachments();
    default:
      const md = getTextMarkdown();
      return md.trim() ? `${markdownToHtml(md)}` : "<p class=\"small\">Noch keine Inhalte</p>";
  }
}

function renderEconomicsTable() {
  if (!state.blocks.economics.rows.length) return "";
  const rows = state.blocks.economics.rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.label)}</td>
      <td>${formatCurrency(row.cost)}</td>
    </tr>
  `).join("\n");
  return `
    <table class="table">
      <thead><tr><th>Position</th><th>Kosten</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p><strong>Gesamtkosten:</strong> ${formatCurrency(sumEconomics())}</p>
  `;
}

function renderTimeTable() {
  const rows = state.blocks.time_compare.rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.phase)}</td>
      <td>${Number(row.planned) || 0}</td>
      <td>${Number(row.actual) || 0}</td>
    </tr>
  `).join("\n");
  const totals = sumTime();
  return `
    <table class="table">
      <thead><tr><th>Phase</th><th>Plan (Std)</th><th>Ist (Std)</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><th>Summe</th><th>${totals.totalPlanned}</th><th>${totals.totalActual}</th></tr>
      </tfoot>
    </table>
  `;
}

function renderAttachments() {
  if (!state.blocks.attachments.items.length) return "<p class=\"small\">Keine Anlagen.</p>";
  const items = state.blocks.attachments.items.map((item) => `
    <figure>
      <img src="${item.dataUrl}" alt="${escapeHtml(item.name)}" />
      <figcaption>${escapeHtml(item.description || item.name)}</figcaption>
    </figure>
  `).join("\n");
  return items;
}

function updatePageEstimate() {
  const text = getAllTextContent();
  const chars = text.length;
  const pages = Math.max(1, Math.ceil(chars / 1800));
  els.pageEstimate.textContent = `${chars} Zeichen · ~${pages} Seiten`;
}

function getAllTextContent() {
  const blocksText = BLOCKS.map((block) => {
    const data = state.blocks[block.id];
    if (!data) return "";
    switch (block.id) {
      case "requirements":
        return `${data.must}\n${data.can}`;
      case "economics":
        return `${data.makeOrBuy || ""}\n${data.notes}\n${data.amortizationMonths || ""}\n${state.blocks.economics.rows.map((r) => `${r.label} ${r.cost}`).join("\n")}`;
      case "time_compare":
        return state.blocks.time_compare.rows.map((r) => `${r.phase} ${r.planned} ${r.actual}`).join("\n");
      case "attachments":
        return state.blocks.attachments.items.map((i) => `${i.description || i.name}`).join("\n");
      default:
        if (block.type === "text" && Array.isArray(block.fields) && block.fields.length) {
          const fields = data.fields || {};
          const any = block.fields.some((f) => String(fields[f.id] || "").trim());
          if (any) {
            return block.fields.map((f) => String(fields[f.id] || "")).join("\n");
          }
        }
        return data.text || "";
    }
  }).join("\n");
  return stripMarkdown(blocksText);
}

function sumEconomics() {
  return state.blocks.economics.rows.reduce((sum, row) => sum + Number(row.cost || 0), 0);
}

function sumTime() {
  const totals = state.blocks.time_compare.rows.reduce(
    (acc, row) => {
      acc.totalPlanned += Number(row.planned || 0);
      acc.totalActual += Number(row.actual || 0);
      return acc;
    },
    { totalPlanned: 0, totalActual: 0 }
  );
  return totals;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(Number(value || 0));
}

function professionLabel(value) {
  switch (value) {
    case "fiae":
      return "Fachinformatiker/in Anwendungsentwicklung";
    case "fidpa":
      return "Fachinformatiker/in Daten- und Prozessanalyse";
    default:
      return "Fachinformatiker/in Systemintegration";
  }
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[(.+?)\]\((.+?)\)/g, "$1")
    .replace(/#+\s/g, "")
    .replace(/\n+/g, " ")
    .trim();
}

function markdownToHtml(text) {
  if (!text) return "";
  let html = escapeHtml(text);
  html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  const lines = html.split("\n");
  let inList = false;
  const parsed = [];
  lines.forEach((line) => {
    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) {
        parsed.push("<ul>");
        inList = true;
      }
      parsed.push(`<li>${line.slice(2)}</li>`);
    } else {
      if (inList) {
        parsed.push("</ul>");
        inList = false;
      }
      if (line.trim() !== "") parsed.push(`<p>${line}</p>`);
    }
  });
  if (inList) parsed.push("</ul>");
  return parsed.join("");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
function attachAiHandlers() {
  els.blockForm.querySelectorAll("button[data-ai-field]").forEach((button) => {
    button.addEventListener("click", async () => {
      const fieldId = button.dataset.aiField;
      await requestAiTip(fieldId);
    });
  });
}

function renderAiTips() {
  const active = state.ai.enabled && state.ai.optIn && state.ai.apiKey;
  els.aiStatus.textContent = active
    ? "KI aktiv. Klicke auf KI-Tipp im Feld, um Hinweise zu erhalten."
    : "KI ist deaktiviert. Aktiviere sie in den Einstellungen.";

  const currentBlock = state.ui.currentBlock;
  const tips = Object.entries(state.ai.tips).filter(([key]) => key.startsWith(currentBlock));
  els.aiTips.innerHTML = tips.length
    ? tips.map(([key, value]) => `<p><strong>${escapeHtml(key.split(".").slice(-1)[0])}:</strong> ${escapeHtml(value)}</p>`).join("")
    : "<p class=\"small\">Noch keine KI-Tipps.</p>";
}

function buildAiEndpoint() {
  if (!state.ai.endpoint) {
    return `https://generativelanguage.googleapis.com/v1beta/models/${state.ai.model}:generateContent`;
  }
  if (state.ai.endpoint.includes("{model}")) {
    return state.ai.endpoint.replace("{model}", state.ai.model);
  }
  if (state.ai.endpoint.includes(":generateContent")) {
    return state.ai.endpoint;
  }
  return `${state.ai.endpoint.replace(/\/$/, "")}/${state.ai.model}:generateContent`;
}

async function requestAiTip(fieldId) {
  if (!state.ai.enabled) {
    alert("KI ist deaktiviert. Aktiviere sie in den Einstellungen.");
    return;
  }
  if (!state.ai.optIn) {
    alert("Bitte zuerst die Zustimmung zur Datenuebertragung geben.");
    return;
  }
  if (!state.ai.apiKey) {
    alert("Bitte API-Key in den Einstellungen hinterlegen.");
    return;
  }

  const content = getFieldContent(fieldId);
  const prompt = `Du bist ein IHK-Pruefungscoach fuer Fachinformatiker. Gib kurze, konkrete Tipps (max. 4 Saetze) fuer das Feld "${fieldId}". Kontext: ${content || "(leer)"}.`;

  try {
    els.aiStatus.textContent = "KI arbeitet...";
    const endpoint = buildAiEndpoint();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": state.ai.apiKey },
      body: JSON.stringify({
        contents: [
          { parts: [{ text: prompt }] }
        ]
      })
    });

    if (!response.ok) {
      throw new Error("KI-Request fehlgeschlagen");
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    state.ai.tips[fieldId] = text.trim() || "Kein Tipp erhalten.";
    renderAiTips();
    saveState();
  } catch (err) {
    console.error(err);
    alert("KI-Tipp konnte nicht geladen werden.");
  } finally {
    renderAiTips();
  }
}

function getFieldContent(fieldId) {
  const [blockId, field] = fieldId.split(".");
  const block = state.blocks[blockId];
  if (!block) return "";
  if (block.fields && block.fields[field] !== undefined) return String(block.fields[field] || "");
  return String(block[field] || "");
}

function setupExportHandlers() {
  els.exportPdf.addEventListener("click", () => requestExport("pdf"));
  els.exportDocx.addEventListener("click", () => requestExport("docx"));
  els.exportJson.addEventListener("click", () => exportJson());

  els.cancelExport.addEventListener("click", () => {
    els.exportDialog.close();
  });

  els.confirmExport.addEventListener("click", async () => {
    if (!els.anonConfirm.checked) {
      alert("Bitte bestaetige die Anonymisierung.");
      return;
    }
    state.ui.anonConfirmed = true;
    els.exportDialog.close();
    if (state.ui.pendingExport === "pdf") {
      window.print();
    } else if (state.ui.pendingExport === "docx") {
      await exportDocx();
    }
  });
}

function getExportWarnings() {
  const warnings = [];

  const requiredSteps = WIZARD_STEPS.filter((s) => s.required && s.kind !== "setup" && s.kind !== "finish");
  const missingSteps = requiredSteps.filter((s) => validateWizardStep(s).status === "block");
  if (missingSteps.length) {
    const show = missingSteps.slice(0, 6).map((s) => s.title).join(", ");
    warnings.push(
      `Offene Pflichtfragen: ${missingSteps.length}${show ? ` (z. B. ${show}${missingSteps.length > 6 ? ", ..." : ""})` : ""}`
    );
  }

  const text = getAllTextContent();
  const placeholderHits = [];
  const placeholderPatterns = [
    /<\.\.\.>/g,
    /<kurz/gi,
    /<was/gi,
    /<wer/gi,
    /<x>/gi,
    /<Testsystem>/gi
  ];
  placeholderPatterns.forEach((re) => {
    if (re.test(text)) placeholderHits.push(re.source.replace(/\\|\\b|\\B/g, ""));
  });
  if (placeholderHits.length) {
    warnings.push("Platzhalter gefunden (bitte ersetzen): z. B. <...>, <x>.");
  }

  const ipRegex = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;
  if (ipRegex.test(text)) warnings.push("Moegliche IP-Adresse gefunden. Bitte anonymisieren.");

  const secretRegex = /\b(passwort|password|secret|token|api[-_ ]?key)\b/i;
  if (secretRegex.test(text)) warnings.push("Moegliche Geheimnisse (Passwort/Token/Key) gefunden. Bitte entfernen/anonymisieren.");

  return warnings;
}

function requestExport(type) {
  state.ui.pendingExport = type;
  els.anonConfirm.checked = state.ui.anonConfirmed;
  if (els.exportWarnings) {
    const warnings = getExportWarnings();
    if (!warnings.length) {
      els.exportWarnings.textContent = "Keine Warnungen gefunden. Trotzdem bitte Anonymisierung pruefen.";
    } else {
      els.exportWarnings.innerHTML = `<strong>Hinweise:</strong><ul>${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>`;
    }
  }
  els.exportDialog.showModal();
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  saveAs(blob, "ihk-projekt.json");
}

function setupImport() {
  els.importButton.addEventListener("click", () => els.importFile.click());
  els.importFile.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      state = mergeState(cloneState(DEFAULT_STATE), data);
      WIZARD_STEPS = buildWizardSteps();
      applyTheme();
      initMetaBindings();
      renderBlockList();
      renderWizard();
      renderBlockForm();
      renderPreview();
      saveState();
    } catch (err) {
      alert("Import fehlgeschlagen. Bitte JSON pruefen.");
    }
  });
}

async function exportDocx() {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun } = docx;
  const children = [];

  children.push(new Paragraph({
    text: state.meta.title || "Projektdokumentation",
    heading: HeadingLevel.HEADING_1
  }));

  const metaLine = [
    state.meta.company && `Betrieb: ${state.meta.company}`,
    state.meta.department && `Abteilung: ${state.meta.department}`,
    state.meta.contact && `Ansprechpartner: ${state.meta.contact}`,
    state.meta.context && `Umfeld: ${state.meta.context}`,
    state.meta.period && `Zeitraum: ${state.meta.period}`,
    state.meta.region && `IHK: ${state.meta.region}`,
    `Beruf: ${professionLabel(state.meta.profession)}`
  ].filter(Boolean).join(" · ");

  if (metaLine) {
    children.push(new Paragraph({ text: metaLine }));
  }

  BLOCKS.forEach((block) => {
    children.push(new Paragraph({ text: block.title, heading: HeadingLevel.HEADING_2 }));
    if (block.id === "attachments") {
      if (!state.blocks.attachments.items.length) {
        children.push(new Paragraph({ text: "(keine Anlagen)" }));
      } else {
        state.blocks.attachments.items.forEach((item) => {
          if (item.name) children.push(new Paragraph({ text: item.name }));
          if (item.description) children.push(new Paragraph({ text: item.description }));
          if (item.dataUrl) {
            const bytes = dataUrlToUint8Array(item.dataUrl);
            children.push(new Paragraph({
              children: [new ImageRun({ data: bytes, transformation: { width: 420, height: 260 } })]
            }));
          }
        });
      }
      return;
    }

    const text = blockToPlainText(block.id);
    if (text) {
      text.split("\n").forEach((line) => {
        children.push(new Paragraph({ children: [new TextRun(line)] }));
      });
    } else {
      children.push(new Paragraph({ text: "(keine Inhalte)" }));
    }
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, "projekt-doku.docx");
}

function blockToPlainText(blockId) {
  const data = state.blocks[blockId];
  if (!data) return "";
  const block = BLOCKS.find((b) => b.id === blockId);
  switch (blockId) {
    case "requirements":
      return `MUSS: ${stripMarkdown(data.must)}\nKANN: ${stripMarkdown(data.can)}`;
    case "economics":
      return [
        ...state.blocks.economics.rows.map((row) => `${row.label}: ${formatCurrency(row.cost)}`),
        data.amortizationMonths ? `Amortisation: ${String(data.amortizationMonths)}` : "",
        data.makeOrBuy ? `Make-or-Buy: ${stripMarkdown(String(data.makeOrBuy))}` : "",
        stripMarkdown(String(data.notes || ""))
      ].filter(Boolean).join("\n");
    case "time_compare":
      return state.blocks.time_compare.rows.map((row) => `${row.phase}: Plan ${row.planned} Std, Ist ${row.actual} Std`).join("\n");
    case "attachments":
      return state.blocks.attachments.items.map((item) => item.description || item.name).join("\n");
    default:
      if (block && block.type === "text" && Array.isArray(block.fields) && block.fields.length) {
        const fields = data.fields || {};
        const any = block.fields.some((f) => String(fields[f.id] || "").trim());
        if (any) {
          return block.fields.map((f) => {
            const val = String(fields[f.id] || "").trim();
            if (!val) return "";
            return `${f.label}: ${stripMarkdown(val)}`;
          }).filter(Boolean).join("\n");
        }
      }
      return stripMarkdown(String(data.text || ""));
  }
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function setupThemeToggle() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  if (state.ui.darkMode === false && prefersDark.matches) {
    state.ui.darkMode = true;
  }
  applyTheme();
  els.toggleTheme.addEventListener("click", () => {
    state.ui.darkMode = !state.ui.darkMode;
    applyTheme();
    saveState();
  });
}

function setupSettings() {
  els.openSettings.addEventListener("click", () => {
    els.aiEnabled.value = state.ai.enabled ? "on" : "off";
    els.aiProvider.value = state.ai.provider;
    els.aiModel.value = state.ai.model;
    els.aiEndpoint.value = state.ai.endpoint;
    els.aiKey.value = state.ai.apiKey;
    els.aiOptIn.checked = state.ai.optIn;
    els.settingsDialog.showModal();
  });

  els.saveSettings.addEventListener("click", () => {
    state.ai.enabled = els.aiEnabled.value === "on";
    state.ai.provider = els.aiProvider.value;
    state.ai.model = els.aiModel.value.trim() || state.ai.model;
    state.ai.endpoint = els.aiEndpoint.value.trim() || state.ai.endpoint;
    state.ai.apiKey = els.aiKey.value.trim();
    state.ai.optIn = els.aiOptIn.checked;
    renderAiTips();
    saveState();
    els.settingsDialog.close();
  });

  els.closeSettings.addEventListener("click", () => {
    els.settingsDialog.close();
  });
}

function intervalLabel(minutes) {
  if (minutes < 60) return `${minutes} Minuten`;
  const hours = minutes / 60;
  if (hours === 1) return "1 Stunde";
  if (Number.isInteger(hours)) return `${hours} Stunden`;
  return `${minutes} Minuten`;
}

async function renderBackupsList() {
  if (!els.backupsList) return;
  els.backupsList.innerHTML = "<div class=\"small\">Lade Backups...</div>";

  const items = [];
  for (const minutes of BACKUP_INTERVALS_MIN) {
    const entry = await localforage.getItem(backupKey(minutes));
    if (entry && entry.savedAt && entry.data) items.push(entry);
  }

  if (!items.length) {
    els.backupsList.innerHTML = "<div class=\"small\">Noch keine Backups vorhanden. (Sie werden automatisch erstellt.)</div>";
    return;
  }

  items.sort((a, b) => Number(a.intervalMinutes || 0) - Number(b.intervalMinutes || 0));

  els.backupsList.innerHTML = "";
  items.forEach((entry) => {
    const minutes = Number(entry.intervalMinutes || 0);
    const savedAt = entry.savedAt ? new Date(entry.savedAt) : null;
    const title = entry.data?.meta?.title ? String(entry.data.meta.title) : "";

    const row = document.createElement("div");
    row.className = "backup-item";
    row.innerHTML = `
      <div class="meta">
        <div><strong>${escapeHtml(intervalLabel(minutes))}</strong></div>
        <div class="small">${savedAt ? escapeHtml(savedAt.toLocaleString("de-DE")) : "Unbekannt"}</div>
        ${title ? `<div class="small">Titel: ${escapeHtml(title)}</div>` : ""}
      </div>
      <div>
        <button class="primary" type="button" data-restore="${minutes}">Wiederherstellen</button>
      </div>
    `;
    els.backupsList.appendChild(row);
  });

  els.backupsList.querySelectorAll("button[data-restore]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const minutes = Number(e.currentTarget.dataset.restore);
      const entry = await localforage.getItem(backupKey(minutes));
      if (!entry?.data) return;
      if (!confirm(`Backup (${intervalLabel(minutes)}) wiederherstellen? Der aktuelle Stand wird ueberschrieben.`)) return;
      state = mergeState(cloneState(DEFAULT_STATE), entry.data);
      WIZARD_STEPS = buildWizardSteps();
      applyTheme();
      initMetaBindings();
      renderBlockList();
      renderWizard();
      renderBlockForm();
      renderPreview();
      await saveStateImmediate();
      alert("Backup wiederhergestellt.");
    });
  });
}

function setupBackupsUi() {
  if (!els.openBackups || !els.backupsDialog) return;
  els.openBackups.addEventListener("click", async () => {
    await renderBackupsList();
    els.backupsDialog.showModal();
  });
  if (els.closeBackups) {
    els.closeBackups.addEventListener("click", () => els.backupsDialog.close());
  }
}

function setupAttachments() {
  els.addAttachment.addEventListener("click", () => {
    if (state.ui.currentBlock !== "attachments") {
      state.ui.currentBlock = "attachments";
      renderBlockForm();
      renderBlockList();
      renderPreview();
    }
    els.imageUpload.click();
  });

  els.imageUpload.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    state.blocks.attachments.items.push({ name: file.name, description: "", dataUrl });
    renderBlockForm();
    renderPreview();
    renderBlockList();
    renderWizard();
    saveState();
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js");
  }
}

function initButtons() {
  els.toggleExample.addEventListener("click", () => {
    state.ui.showExample = !state.ui.showExample;
    renderBlockForm();
    renderWizard();
    saveState();
  });
  if (els.saveNow) {
    els.saveNow.addEventListener("click", async () => {
      await performSave();
      alert("Manuell gespeichert.");
    });
  }
  els.toggleGuided.addEventListener("click", () => {
    state.ui.guidedMode = !state.ui.guidedMode;
    if (state.ui.guidedMode) {
      state.ui.stepIndex = 0;
      state.ui.currentBlock = "summary";
    }
    renderWizard();
    renderBlockForm();
    renderBlockList();
    renderPreview();
    saveState();
  });
  if (els.restartWizard) {
    els.restartWizard.addEventListener("click", () => {
      state.ui.guidedMode = true;
      state.ui.stepIndex = 0;
      state.ui.currentBlock = "summary";
      renderWizard();
      renderBlockForm();
      renderBlockList();
      renderPreview();
      saveState();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  els.wizardPrev.addEventListener("click", () => {
    if (!state.ui.guidedMode) return;
    gotoStep(state.ui.stepIndex - 1);
  });
  els.wizardNext.addEventListener("click", () => {
    if (!state.ui.guidedMode) return;
    const step = getCurrentWizardStep();
    const validation = validateWizardStep(step);
    if (validation.status === "block") {
      alert(validation.message || "Bitte dieses Feld zuerst ausfuellen.");
      focusWizardTarget(step);
      return;
    }
    if (state.ui.stepIndex >= WIZARD_STEPS.length - 1) {
      alert("Leitfaden abgeschlossen. Du kannst jetzt exportieren (oben: PDF/DOCX).");
      return;
    }
    gotoStep(state.ui.stepIndex + 1);
  });
}

function setupAutoSave() {
  setInterval(() => {
    performSave();
  }, AUTOSAVE_INTERVAL_MS);
}

async function init() {
  await loadState();
  WIZARD_STEPS = buildWizardSteps();
  initMetaBindings();
  updateSaveStatus();
  setupThemeToggle();
  setupSettings();
  setupBackupsUi();
  setupAttachments();
  setupExportHandlers();
  setupImport();
  initButtons();
  setupAutoSave();
  renderBlockList();
  renderWizard();
  renderBlockForm();
  renderPreview();
  renderAiTips();
  registerServiceWorker();
  saveState();
}

init();




















