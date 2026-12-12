import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Building2, ClipboardCheck, Coins, Home, Wrench } from "lucide-react";
import { Container, PageHeader, PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { poundsToPence, projectBudget } from "@/lib/domureva/funding/feasibility";

export const Route = createFileRoute("/regeneration")({
  head: () => ({
    meta: [
      { title: "Empty property regeneration guide | DOMUREVA" },
      { name: "description", content: "Research an empty property, compare regeneration costs and find official funding and council routes. No funding or eligibility promise." },
    ],
    links: [{ rel: "manifest", href: "/domureva.webmanifest" }],
  }),
  component: RegenerationPage,
});

const SOURCES = [
  { nation: "England", name: "Local Government Association empty homes hub", url: "https://www.local.gov.uk/empty-homes-hub", detail: "Council practice, strategies and aggregate data." },
  { nation: "England", name: "Find your local council", url: "https://www.gov.uk/find-local-council", detail: "Ask the relevant empty homes or private housing team about support." },
  { nation: "England and Wales", name: "HM Land Registry", url: "https://www.gov.uk/search-property-information-land-registry", detail: "Title and tenure checks; not evidence of vacancy." },
  { nation: "Wales", name: "Empty homes grant", url: "https://www.gov.wales/apply-empty-homes-grant", detail: "Check participating councils, current criteria and occupancy obligations." },
  { nation: "Wales", name: "Empty homes loan", url: "https://www.gov.wales/apply-empty-homes-loan", detail: "Secured, repayable funding subject to local assessment." },
  { nation: "Scotland", name: "Scottish Government empty homes", url: "https://www.gov.scot/policies/more-homes/empty-homes/", detail: "Council officers and local assistance." },
  { nation: "UK", name: "Find a Tender", url: "https://www.find-tender.service.gov.uk/", detail: "Public procurement opportunities; separate procurement requirements apply." },
] as const;

const AUDIENCES = [
  { title: "Property owners", icon: Home, text: "Establish your authority, confirm the property's condition and intended use, and ask about reviewed funding options.", route: "/properties/new", cta: "Start a property case" },
  { title: "Councils & housing providers", icon: Building2, text: "Plan a consented referral pilot, document the lawful basis and verify local funding rules before transferring case data.", route: "/council", cta: "Explore council workspace" },
  { title: "Estate agents & professional referrers", icon: ClipboardCheck, text: "Use agreed referral arrangements and confirm owner permission. Do not send private vacant addresses or documents through unapproved channels.", route: "/login", cta: "Sign in for case access" },
  { title: "Builders & surveyors", icon: Wrench, text: "Prepare trade-specific credentials, insurance, an itemised scope and safety responsibilities before submitting a quotation.", route: "/contractors", cta: "Explore contractor workspace" },
] as const;

const FIELDS = [
  ["purchase", "Purchase price"],
  ["works", "Estimated works"],
  ["other", "Fees, taxes and finance costs"],
  ["confirmedGrant", "Confirmed grant for works"],
  ["loan", "Planned repayable borrowing"],
  ["ownerCash", "Available owner cash"],
  ["completedValue", "Estimated completed value"],
] as const;

type MoneyField = (typeof FIELDS)[number][0];
const INITIAL: Record<MoneyField, string> = { purchase: "140000", works: "35000", other: "8000", confirmedGrant: "0", loan: "0", ownerCash: "0", completedValue: "220000" };
const money = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);

function BudgetCalculator() {
  const [amounts, setAmounts] = useState(INITIAL);
  const [contingency, setContingency] = useState("10");
  let result: ReturnType<typeof projectBudget> | null = null;
  let error = "";
  try {
    if (!/^\d{1,3}$/.test(contingency)) throw new Error("Enter a whole contingency percentage.");
    result = projectBudget({
      purchase: poundsToPence(amounts.purchase),
      works: poundsToPence(amounts.works),
      other: poundsToPence(amounts.other),
      confirmedGrant: poundsToPence(amounts.confirmedGrant),
      loan: poundsToPence(amounts.loan),
      ownerCash: poundsToPence(amounts.ownerCash),
      completedValue: poundsToPence(amounts.completedValue),
      contingencyPercent: Number(contingency),
    });
  } catch (e) {
    error = e instanceof Error ? e.message : "Check the amounts.";
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-7" aria-labelledby="budget-heading">
      <div className="flex items-center gap-3"><Coins className="size-6 text-accent" aria-hidden="true" /><h2 id="budget-heading" className="font-display text-2xl font-bold text-primary">Project feasibility</h2></div>
      <p className="mt-2 text-sm text-muted-foreground">Illustrative figures only. Enter your own estimates, including finance costs, taxes and professional fees. A loan is repayable, not a grant. Inputs stay in this page and are not submitted.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {FIELDS.map(([key, label]) => (
          <div key={key}>
            <Label htmlFor={"budget-" + key}>{label} (£)</Label>
            <Input id={"budget-" + key} inputMode="decimal" value={amounts[key]} onChange={(event) => setAmounts((previous) => ({ ...previous, [key]: event.target.value }))} className="mt-2 h-11" />
          </div>
        ))}
        <div><Label htmlFor="budget-contingency">Works contingency (%)</Label><Input id="budget-contingency" inputMode="numeric" value={contingency} onChange={(event) => setContingency(event.target.value)} className="mt-2 h-11" /></div>
      </div>
      <Button variant="outline" className="mt-4 min-h-11" onClick={() => { setAmounts(INITIAL); setContingency("10"); }}>Reset example</Button>
      {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
      {result ? (
        <dl className="mt-6 grid gap-4 rounded-2xl bg-secondary/40 p-4 sm:grid-cols-2" aria-live="polite">
          {([["Total project cost", result.total], ["Net cost after confirmed grant", result.netCost], ["Remaining cash gap", result.cashGap], ["Repayable borrowing", result.loanRepayable], ["Contingency", result.contingency], ["Illustrative value surplus / deficit", result.valueSurplus], ["Excess planned finance", result.excessFinance]] as const).map(([label, value]) => (
            <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-display text-xl font-semibold tabular-nums text-primary">{money(value)}</dd></div>
          ))}
        </dl>
      ) : null}
      <p className="mt-4 text-xs leading-5 text-muted-foreground">This is not a property valuation, finance recommendation or funding decision. Check grant compatibility, restrictions, lender terms and cash flow with qualified advisers.</p>
    </section>
  );
}

function RegenerationPage() {
  const [nation, setNation] = useState("All");
  const [query, setQuery] = useState("");
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if ("serviceWorker" in navigator && window.isSecureContext) {
      void navigator.serviceWorker.register("/domureva-sw.js", { scope: "/" }).catch(() => { /* Installation is optional; normal navigation still works. */ });
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const filtered = SOURCES.filter((source) => (nation === "All" || source.nation === nation || source.nation === "UK" || (source.nation === "England and Wales" && (nation === "England" || nation === "Wales"))) && (source.name + " " + source.detail).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <PageShell>
      <Container>
        <PageHeader eyebrow="Find · Fund · Restore" title="Bring an empty property back into use" description="A practical starting point for property owners and delivery partners. Research your options before opening a case or committing to works." actions={<Button asChild><Link to="/properties/new">Check a property <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>} />
        {!online ? <p role="status" className="mt-4 rounded-xl border border-border p-4 text-sm text-muted-foreground">You appear to be offline. The calculator still works, but case registration and external resources require a connection.</p> : null}
        <section aria-label="Choose your route" className="mt-8 grid gap-4 sm:grid-cols-2">
          {AUDIENCES.map(({ title, icon: Icon, text, route, cta }) => (
            <article key={title} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <Icon className="size-6 text-accent" aria-hidden="true" />
              <h2 className="mt-3 font-display text-xl font-bold text-primary">{title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{text}</p>
              <Button asChild variant="outline" className="mt-4 min-h-11 self-start"><Link to={route}>{cta}</Link></Button>
            </article>
          ))}
        </section>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <BudgetCalculator />
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-7" aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="font-display text-2xl font-bold text-primary">Official starting points</h2>
            <p className="mt-2 text-sm text-muted-foreground">Reference links only, not connected feeds or confirmation of eligibility. Confirm availability and local conditions before relying on them. Northern Ireland requires separate local review.</p>
            <div className="mt-4 flex flex-col gap-3">
              <div><Label htmlFor="source-nation">Jurisdiction</Label><select id="source-nation" value={nation} onChange={(event) => setNation(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground">{["All", "England", "Wales", "Scotland", "Northern Ireland"].map((name) => <option key={name}>{name}</option>)}</select></div>
              <div><Label htmlFor="source-query">Search resources</Label><Input id="source-query" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-2 h-11" placeholder="Council, loan, title…" /></div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground" role="status">{filtered.length} resources shown</p>
            {filtered.length ? <ul className="mt-2 divide-y divide-border">{filtered.map((source) => <li key={source.url} className="py-4"><p className="text-xs text-muted-foreground">{source.nation}</p><a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4">{source.name}<ArrowRight className="size-4 shrink-0" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a><p className="text-sm text-muted-foreground">{source.detail}</p></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No matching references. Try another jurisdiction or search term.</p>}
          </section>
        </div>
        <section className="mt-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-bold text-primary">Use on your phone</h2>
          <p className="mt-2 text-sm text-muted-foreground">Open your browser menu and choose Install app or Add to Home Screen where supported. Private case data is never cached by the Domureva service worker. Native Android/iOS distribution is separate.</p>
        </section>
      </Container>
    </PageShell>
  );
}
