import { LanguageIcon } from "@/components/icons/language-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";

const languages = [
  { name: "English", level: "Fluent" },
  { name: "Hindi", level: "Native" },
  { name: "JavaScript", level: "Advanced" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background px-6 py-10 text-foreground">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <LanguageIcon className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Languages</p>
              <h1 className="text-xl font-semibold">Profile languages</h1>
            </div>
          </div>

          <ModeToggle />
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {languages.map((language) => (
            <div
              key={language.name}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-foreground">
                <LanguageIcon className="size-5" />
              </div>
              <div>
                <p className="font-medium">{language.name}</p>
                <p className="text-sm text-muted-foreground">{language.level}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}