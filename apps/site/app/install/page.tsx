import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage, GuideSection } from "../components/GuidePage";

export const metadata: Metadata = {
  title: "ထည့်သွင်းနည်း | Panda Wrapped",
  description: "Panda Wrapped ကို Chrome၊ Edge သို့မဟုတ် Firefox တွင် ထည့်သွင်းပြီး Foodpanda Myanmar Wrapped ကို ကြည့်ရှုပါ။",
};

// Temporary builds while the store listings are in review. Swap to the store URLs once approved.
const downloads = {
  chrome: "https://www.mediafire.com/file/64toz4cgufqn8aa/panda-wrapped-0.1.0-chrome.zip/file",
  firefox: "https://www.mediafire.com/file/hjt6jv1vatidm05/panda-wrapped-0.1.0-firefox.zip/file",
};

function DownloadButton({ href, label }: { href: string; label: string }) {
  return (
    <p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block rounded-full bg-lime px-6 py-3 font-bold text-ink! no-underline!"
      >
        {label}
      </a>
    </p>
  );
}

export default function Install() {
  return (
    <GuidePage
      lang="my"
      title="Panda Wrapped ထည့်သွင်းနည်း"
      intro="Extension ကို Chrome Web Store နှင့် Firefox Add-ons တွင် စိစစ်နေဆဲ ဖြစ်ပါသည်။ ယခုလောလောဆယ် အောက်ပါ link များမှ download ယူပြီး Developer mode ဖြင့် ထည့်သွင်း စမ်းသုံးနိုင်ပါသည်။ ကွန်ပျူတာ (desktop) browser တွင်သာ အသုံးပြုနိုင်ပါသည်။"
    >
      <GuideSection title="Google Chrome">
        <DownloadButton href={downloads.chrome} label="Chrome အတွက် Download" />
        <ol>
          <li>
            အထက်ပါ ခလုတ်ကို နှိပ်ပါ။ MediaFire စာမျက်နှာ ပွင့်လာလျှင် အပြာရောင် <strong>Download</strong> ခလုတ်ကို နှိပ်ပြီး{" "}
            <code>panda-wrapped-0.1.0-chrome.zip</code> ကို ယူပါ။ (ကြော်ငြာ popup များ ပေါ်လာပါက ပိတ်လိုက်ပါ။)
          </li>
          <li>
            Download ရလာသော ZIP ဖိုင်ကို right-click နှိပ်ပြီး <strong>Extract All</strong> ဖြင့် ဖြည်ပါ။ ဖြည်ထားသော folder ကို
            မဖျက်ဘဲ သိမ်းထားပါ။ (ဖျက်လိုက်လျှင် extension အလုပ်မလုပ်တော့ပါ။)
          </li>
          <li>
            Chrome ၏ address bar တွင် <code>chrome://extensions</code> ဟု ရိုက်ပြီး Enter နှိပ်ပါ။
          </li>
          <li>
            ညာဘက်အပေါ်ထောင့်ရှိ <strong>Developer mode</strong> ကို ဖွင့်ပါ။
          </li>
          <li>
            ဘယ်ဘက်အပေါ်တွင် ပေါ်လာသော <strong>Load unpacked</strong> ကို နှိပ်ပြီး ဖြည်ထားသော folder (
            <code>manifest.json</code> ပါသော folder) ကို ရွေးပါ။
          </li>
          <li>
            Extension စာရင်းတွင် <strong>Panda Wrapped (unofficial)</strong> ပေါ်လာလျှင် ထည့်သွင်းပြီးပါပြီ။ Toolbar ရှိ
            ပဟေဠိပုံ (🧩) icon မှ pin လုပ်ထားနိုင်ပါသည်။
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Microsoft Edge">
        <p>Edge တွင် Chrome အတွက် ZIP ကိုပဲ အသုံးပြုပါ။</p>
        <DownloadButton href={downloads.chrome} label="Edge အတွက် Download" />
        <ol>
          <li>ZIP ကို download ယူပြီး folder တစ်ခုအဖြစ် ဖြည်ထားပါ။</li>
          <li>
            Address bar တွင် <code>edge://extensions</code> ဟု ရိုက်ပြီး Enter နှိပ်ပါ။
          </li>
          <li>
            ဘယ်ဘက် menu ရှိ <strong>Developer mode</strong> ကို ဖွင့်ပါ။
          </li>
          <li>
            <strong>Load unpacked</strong> ကို နှိပ်ပြီး <code>manifest.json</code> ပါသော folder ကို ရွေးပါ။
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Mozilla Firefox">
        <DownloadButton href={downloads.firefox} label="Firefox အတွက် Download" />
        <p>Firefox 140 သို့မဟုတ် နောက်ပိုင်း version လိုအပ်ပါသည်။</p>
        <ol>
          <li>
            အထက်ပါ ခလုတ်မှ MediaFire စာမျက်နှာသို့ သွားပြီး <strong>Download</strong> ကို နှိပ်ကာ{" "}
            <code>panda-wrapped-0.1.0-firefox.zip</code> ကို ယူပါ။ ဤ ZIP ကို ဖြည်ရန် မလိုပါ။
          </li>
          <li>
            Address bar တွင် <code>about:debugging#/runtime/this-firefox</code> ဟု ရိုက်ပြီး Enter နှိပ်ပါ။
          </li>
          <li>
            <strong>Load Temporary Add-on…</strong> ကို နှိပ်ပါ။
          </li>
          <li>
            Download ယူထားသော <code>panda-wrapped-0.1.0-firefox.zip</code> ဖိုင်ကို တိုက်ရိုက် ရွေးပါ။
          </li>
          <li>
            <strong>Panda Wrapped (unofficial)</strong> စာရင်းတွင် ပေါ်လာလျှင် ထည့်သွင်းပြီးပါပြီ။
          </li>
        </ol>
        <p>
          <strong>သတိပြုရန်</strong> — Firefox တွင် ဤနည်းဖြင့် ထည့်ထားသော extension သည် ယာယီသာ ဖြစ်ပြီး Firefox ကို
          ပိတ်ပြီး ပြန်ဖွင့်လျှင် ပျောက်သွားပါမည်။ ထိုအခါ အဆင့် ၂ မှ ၄ ကို ပြန်လုပ်ပါ။ Firefox Add-ons တွင် အတည်ပြုပြီးပါက
          ပုံမှန်အတိုင်း ထည့်သွင်းနိုင်ပါမည်။
        </p>
      </GuideSection>

      <GuideSection title="ပထမဆုံး Wrapped ကြည့်ရန်">
        <ol>
          <li>
            <a href="https://www.foodpanda.com.mm/">foodpanda.com.mm</a> ကို ဖွင့်ပါ။ Extension မထည့်ခင်ကတည်းက
            ဖွင့်ထားပြီးသား tab ဖြစ်လျှင် refresh လုပ်ပါ။
          </li>
          <li>သင့် Foodpanda အကောင့်ဖြင့် log in ဝင်ပါ။</li>
          <li>
            Orders စာမျက်နှာ{" "}
            <a href="https://www.foodpanda.com.mm/new/orders">foodpanda.com.mm/new/orders</a> သို့ သွားပါ။
          </li>
          <li>
            စာမျက်နှာပေါ်တွင် ပေါ်လာသော <strong>Get my Wrapped</strong> ခလုတ်ကို နှိပ်ပါ။
          </li>
          <li>
            အော်ဒါများကို စုဆောင်းနေစဉ် tab ကို မပိတ်ပါနှင့်။ ပြီးလျှင် သင့် Wrapped ကို tab အသစ်တွင် ဖွင့်ပေးပါမည်။
          </li>
        </ol>
        <p>
          သင့်ဒေတာများသည် သင့် browser အတွင်း၌သာ ရှိပြီး မည်သည့် server သို့မျှ ပို့မည် မဟုတ်ပါ။{" "}
          <Link href="/privacy">Privacy အသေးစိတ်</Link>
        </p>
        <p>
          <Link href="/support">ထည့်သွင်းရာတွင် အခက်အခဲရှိလျှင် သို့မဟုတ် အော်ဒါများ မပေါ်လျှင် အကူအညီရယူရန်</Link>
        </p>
      </GuideSection>
    </GuidePage>
  );
}
