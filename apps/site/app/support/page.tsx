import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage, GuideSection } from "../components/GuidePage";

export const metadata: Metadata = {
  title: "Support | Panda Wrapped",
  description: "Help with signing in, missing Foodpanda Myanmar orders, deleting your recap and reporting a bug.",
};

export default function Support() {
  return (
    <GuidePage title="Support" intro="Help with your Foodpanda Myanmar recap.">
      <GuideSection title="Is it safe to use?">
        <p>
          The extension reads orders when you start a recap. It stores order codes and
          purchase details in your browser profile and discards fields such as addresses,
          phone numbers and payment-method details. Foodpanda receives the order request.
          Restaurant image hosts can see your IP address when your slides load their images.
        </p>
        <p><Link href="/privacy">Read the privacy policy</Link> for the full list of saved details.</p>
      </GuideSection>
      <GuideSection title="Why do I need to sign in?">
        <p>
          Foodpanda requires an active session to show your order history. Sign in on
          Foodpanda itself. When you choose <strong>Get my Wrapped</strong>, the extension
          uses your existing session token to request your orders from Foodpanda. The
          extension never asks for your password or saves the token.
        </p>
      </GuideSection>
      <GuideSection title="Which countries does it support?">
        <p>
          Myanmar only. Open <a href="https://www.foodpanda.com.mm/">www.foodpanda.com.mm</a> in
          the browser profile where you installed Panda Wrapped. The launcher appears on that
          website. The extension uses the Myanmar order-history service and shows spending in MMK.
        </p>
      </GuideSection>
      <GuideSection title="Which browsers does it work in?">
        <p>
          Firefox and Microsoft Edge on desktop and on Android mobile, and Chrome on desktop.
          On mobile in Firefox or Edge, open foodpanda.com.mm with desktop site mode on —
          <strong>Desktop site</strong> in Firefox&rsquo;s menu, or <strong>View desktop site</strong> in Edge&rsquo;s.
          Otherwise the <strong>Get my Wrapped</strong> button will not appear. Get it from{" "}
          <Link href="/install">the install page</Link> — Firefox and Edge installs come
          from their add-on stores, while Chrome still uses the temporary download until its
          Chrome Web Store listing is approved.
        </p>
      </GuideSection>
      <GuideSection title="Why does it say “No orders yet”?">
        <ol>
          <li>Open your order history on Foodpanda Myanmar. Check that you’re in the account with the orders you want to see.</li>
          <li>Refresh the Foodpanda tab after installing or signing in. On mobile in Firefox or Edge, turn on desktop site mode first (<strong>Desktop site</strong> in Firefox&rsquo;s menu, <strong>View desktop site</strong> in Edge&rsquo;s) — the button only appears on the desktop site. Choose <strong>Get my Wrapped</strong> and keep the tab open until the fetch finishes.</li>
          <li>If Foodpanda asks you to log in again, renew your session. For a network error, check your connection. For a rate limit, wait a minute before choosing <strong>Try again</strong>.</li>
        </ol>
        <p>
          If only some orders came through after a connection or server error, <strong>View partial</strong> opens
          the saved results when available. You can run the recap again to replace them.
          In the deck, choose <strong>All time</strong> to include earlier years. Cancelled orders are excluded from the statistics.
        </p>
      </GuideSection>
      <GuideSection title="How do I delete my data?">
        <p>
          Remove Panda Wrapped from your browser’s extensions manager to delete its saved
          orders. To keep the extension installed, delete the <code>wrapped</code> entry in its
          local storage using extension developer tools. Clearing Foodpanda’s site data or
          signing out leaves the saved recap in the extension. Your Foodpanda account keeps its own order history.
        </p>
      </GuideSection>
      <GuideSection title="How do I report a bug?">
        <p>
          Email <a href="mailto:chammyae.zawaud@gmail.com?subject=Panda%20Wrapped%20bug">chammyae.zawaud@gmail.com</a> with
          your browser, browser and extension versions, the steps you took and any error message.
          Leave out login tokens, order codes, addresses and screenshots with personal details.
        </p>
      </GuideSection>
    </GuidePage>
  );
}
