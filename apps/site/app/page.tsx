import Link from "next/link";
import { SiteFooter } from "./components/SiteFooter";
import WrappedDemo from "./demo/WrappedDemo";

const steps = [
  { n: "၀၁", title: "Extension ထည့်ပါ", body: "Panda Wrapped ကို Firefox နှင့် Edge (desktop နှင့် Android mobile) တွင် store မှ ထည့်သွင်းပါ။ Chrome အတွက် ထည့်နည်းကိုလည်း ဤနေရာတွင် ကြည့်ပါ။", href: "/install" },
  { n: "၀၂", title: "Foodpanda သို့ log in ဝင်ပါ", body: "Chrome desktop သို့မဟုတ် Firefox/Edge desktop/Android mobile browser တွင် foodpanda.com.mm ကို ဖွင့်ပါ။ Mobile တွင်ဆိုလျှင် desktop site mode (Firefox: Desktop site / Edge: View desktop site) ဖြင့် ဖွင့်ပေးပါ။" },
  {
    n: "၀၃",
    title: "Orders စာမျက်နှာသို့ သွားပါ",
    body: "foodpanda.com.mm/new/orders ကို ဖွင့်ပါ။ ဤနေရာကို နှိပ်၍လည်း သွားနိုင်ပါသည်။",
    href: "https://www.foodpanda.com.mm/new/orders",
  },
  { n: "၀၄", title: "“Get my Wrapped” ကို နှိပ်ပါ", body: "သင့်တစ်နှစ်တာ အစားအသောက် မှတ်တမ်းကို ချက်ချင်း ကြည့်ရှုနိုင်ပါပြီ။" },
];

export default function Home() {
  return (
    <>
      <main lang="my" className="min-h-dvh overflow-hidden bg-gradient-to-br from-panda via-grape to-ink">
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-28">
          <div className="flex flex-col gap-8">
            <p className="text-sm font-bold text-lime">
              <span className="uppercase tracking-[0.3em]">Panda Wrapped</span> · တရားဝင် မဟုတ်ပါ
            </p>
            <h1 className="font-display text-5xl leading-[1.45] md:text-7xl">
              သင့်တစ်နှစ်တာ
              <br />
              အစားအသောက်။
            </h1>
            <p className="max-w-xl text-lg leading-8 text-cream/80">
              အများဆုံးမှာခဲ့သော ဆိုင်များ၊ အကြိုက်ဆုံး ဟင်းလျာများ၊ ညနက်ပိုင်း ဗိုက်ဆာမှုများ — သင့် Foodpanda
              မှတ်တမ်းကို Wrapped အဖြစ် ပြန်ကြည့်ပါ။ ဒေတာအားလုံး သင့် browser ထဲမှာပဲ ရှိပါသည်။
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/install"
                className="rounded-full bg-lime px-6 py-3 font-bold text-ink transition hover:brightness-95"
              >
                Extension ထည့်သွင်းရန်
              </Link>
              <Link href="/privacy" className="rounded-full bg-cream/10 px-6 py-3 font-bold transition hover:bg-cream/20">
                သင့်ဒေတာကို ကိုင်တွယ်ပုံ
              </Link>
            </div>
            <p className="max-w-xl text-sm leading-7 text-cream/60">
              Firefox Add-ons နှင့် Microsoft Edge Add-ons တွင် ထည့်သွင်းနိုင်ပါပြီ။ Firefox နှင့် Edge ကို desktop နှင့်
              Android mobile နှစ်ခုလုံးတွင် အသုံးပြုနိုင်ပါသည် — mobile တွင်ဆိုလျှင် Foodpanda ကို desktop site mode ဖြင့်
              ဖွင့်ပေးရန် လိုအပ်ပါသည်။ Chrome Web Store တွင် စိစစ်နေဆဲ ဖြစ်ပါသည်။
            </p>
          </div>
          <div className="-mx-6 lg:mx-0">
            <WrappedDemo />
            <p className="mt-2 text-center text-xs text-cream/50">စမ်းသပ်ပြသရန် အော်ဒါများဖြင့် ပြုလုပ်ထားသော နမူနာ။</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20">
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => {
              const body = (
                <>
                  <span className="font-display text-4xl text-sun">{s.n}</span>
                  <h2 className="mt-3 text-xl font-bold leading-relaxed">{s.title}</h2>
                  <p className="mt-1 leading-7 text-cream/70">{s.body}</p>
                </>
              );
              return (
                <li key={s.n} className="rounded-3xl bg-cream/10 p-6 backdrop-blur">
                  {s.href ? (
                    <Link href={s.href} className="block">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
