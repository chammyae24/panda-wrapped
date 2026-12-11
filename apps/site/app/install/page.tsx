import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage, GuideSection } from "../components/GuidePage";

export const metadata: Metadata = {
  title: "ထည့်သွင်းနည်း | Panda Wrapped",
  description:
    "Panda Wrapped ကို Firefox (desktop နှင့် Android mobile) သို့မဟုတ် Microsoft Edge (desktop နှင့် Android mobile) Add-ons store မှ ထည့်သွင်းပြီး Foodpanda Myanmar Wrapped ကို ကြည့်ရှုပါ။",
};

// Firefox and Edge are approved and listed on their add-on stores. Chrome is still in
// review on the Chrome Web Store, so it keeps using the temporary MediaFire build for now.
const downloads = {
  firefox: "https://addons.mozilla.org/en-US/firefox/addon/panda-wrapped-unofficial/",
  edge: "https://microsoftedge.microsoft.com/addons/detail/panda-wrapped-unofficial/ijbkejofddippkamkkbaggpjfppfhgac",
  chrome: "https://www.mediafire.com/file/64toz4cgufqn8aa/panda-wrapped-0.1.1-chrome.zip/file",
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
      intro="Panda Wrapped ကို Firefox Add-ons နှင့် Microsoft Edge Add-ons တို့တွင် ထည့်သွင်းနိုင်ပါပြီ။ Firefox နှင့် Edge ကို desktop နှင့် Android mobile နှစ်ခုလုံးတွင် အသုံးပြုနိုင်ပါသည်။ Mobile တွင်ဆိုလျှင် foodpanda.com.mm ကို desktop site mode ဖြင့် ဖွင့်ရပါမည် (Firefox: Desktop site / Edge: View desktop site)။ Chrome Web Store တွင် စိစစ်နေဆဲ ဖြစ်သောကြောင့် Chrome အတွက်သာ အောက်ပါ ZIP ကို download ယူပြီး Developer mode ဖြင့် ထည့်သွင်းရမည် ဖြစ်ပါသည်။"
    >
      <GuideSection title="Mozilla Firefox">
        <p>
          Firefox ကို <strong>desktop</strong> နှင့် <strong>Android mobile</strong> နှစ်ခုလုံးတွင် အသုံးပြုနိုင်ပါသည်။ Desktop
          အတွက် Firefox 140 သို့မဟုတ် နောက်ပိုင်း၊ Android mobile အတွက် Firefox 142 သို့မဟုတ် နောက်ပိုင်း version လိုအပ်ပါသည်။
        </p>
        <DownloadButton href={downloads.firefox} label="Firefox Add-ons တွင် ရယူရန်" />
        <p>
          <strong>Desktop နှင့် Android mobile နှစ်ခုစလုံးအတွက်:</strong>
        </p>
        <ol>
          <li>အထက်ပါ ခလုတ်ကို နှိပ်ပါ။ Firefox Add-ons (addons.mozilla.org) စာမျက်နှာ ပွင့်လာပါမည်။</li>
          <li>
            <strong>+ Add to Firefox</strong> ခလုတ်ကို နှိပ်ပါ။
          </li>
          <li>
            အတည်ပြုရန် dialog ပေါ်လာလျှင် <strong>Add</strong> (သို့မဟုတ် Android တွင် <strong>Install</strong>) ကို နှိပ်ပါ။
          </li>
          <li>
            <strong>Panda Wrapped (unofficial)</strong> ထည့်သွင်းပြီးပါက foodpanda.com.mm ကို ဖွင့်ပါ။ Orders စာမျက်နှာတွင်{" "}
            <strong>Get my Wrapped</strong> ခလုတ် ပေါ်လာပါမည်။ Android တွင် extension ကို Firefox ၏ menu (
            <strong>⋮ &gt; Extensions</strong>) မှာလည်း ဝင်ရောက်ကြည့်ရှုနိုင်ပါသည်။
          </li>
          <li>
            <strong>Android mobile တွင်သာ:</strong> foodpanda.com.mm ကို ဖွင့်ပြီးနောက် Firefox ၏ menu (
            <strong>⋮ &gt; Desktop site</strong>) ကို ဖွင့်ပေးထားရပါမည်။ Desktop site mode မဟုတ်လျှင်{" "}
            <strong>Get my Wrapped</strong> ခလုတ် ပေါ်လာမည်မဟုတ်ပါ။
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Microsoft Edge">
        <p>
          Edge ကို <strong>desktop</strong> နှင့် <strong>Android mobile</strong> နှစ်ခုလုံးတွင် အသုံးပြုနိုင်ပါသည်။
        </p>
        <DownloadButton href={downloads.edge} label="Edge Add-ons တွင် ရယူရန်" />
        <p>
          <strong>Desktop နှင့် Android mobile နှစ်ခုစလုံးအတွက်:</strong>
        </p>
        <ol>
          <li>အထက်ပါ ခလုတ်ကို နှိပ်ပါ။ Microsoft Edge Add-ons စာမျက်နှာ ပွင့်လာပါမည်။</li>
          <li>
            <strong>Get extension</strong> ခလုတ်ကို နှိပ်ပါ။
          </li>
          <li>
            အတည်ပြုရန် dialog ပေါ်လာလျှင် <strong>Add extension</strong> ကို နှိပ်ပါ။
          </li>
          <li>
            Extension ထည့်သွင်းပြီးပါက desktop တွင် Edge toolbar ရှိ ပဟေဠိပုံ (🧩) icon မှ{" "}
            <strong>Panda Wrapped (unofficial)</strong> ကို pin လုပ်ထားနိုင်ပါသည်။
          </li>
          <li>
            <strong>Android mobile တွင်သာ:</strong> Extension ထည့်သွင်းပြီးနောက် foodpanda.com.mm ကို ဖွင့်ပါ။ ထို့နောက် Edge ၏
            menu (<strong>⋮ &gt; View desktop site</strong>) ကို ဖွင့်ပေးထားရပါမည်။ View desktop site mode မဟုတ်လျှင်{" "}
            <strong>Get my Wrapped</strong> ခလုတ် ပေါ်လာမည်မဟုတ်ပါ။
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Google Chrome">
        <DownloadButton href={downloads.chrome} label="Chrome အတွက် Download" />
        <ol>
          <li>
            အထက်ပါ ခလုတ်ကို နှိပ်ပါ။ MediaFire စာမျက်နှာ ပွင့်လာလျှင် အပြာရောင် <strong>Download</strong> ခလုတ်ကို နှိပ်ပြီး{" "}
            <code>panda-wrapped-0.1.1-chrome.zip</code> ကို ယူပါ။ (ကြော်ငြာ popup များ ပေါ်လာပါက ပိတ်လိုက်ပါ။)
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

      <GuideSection title="ပထမဆုံး Wrapped ကြည့်ရန်">
        <ol>
          <li>
            <a href="https://www.foodpanda.com.mm/">foodpanda.com.mm</a> ကို ဖွင့်ပါ။ Extension မထည့်ခင်ကတည်းက
            ဖွင့်ထားပြီးသား tab ဖြစ်လျှင် refresh လုပ်ပါ။ <strong>Mobile (Firefox/Edge) တွင်ဆိုလျှင်</strong> desktop site mode
            ကို ဖွင့်ထားရပါမည် — Firefox: menu (<strong>⋮ &gt; Desktop site</strong>)၊ Edge: menu (
            <strong>⋮ &gt; View desktop site</strong>)။ မဟုတ်လျှင် <strong>Get my Wrapped</strong> ခလုတ် ပေါ်လာမည်မဟုတ်ပါ။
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
