import type { Metadata } from "next";
import { GuidePage, GuideSection } from "../components/GuidePage";

export const metadata: Metadata = {
  title: "Privacy policy | Panda Wrapped",
  description: "What the Panda Wrapped extension reads, what it saves in your browser and how to delete your recap.",
};

export default function Privacy() {
  return (
    <GuidePage title="Privacy policy" intro="Last updated: 7 December 2026">
      <GuideSection title="When you start a recap">
        <p>
          Panda Wrapped is an unofficial extension for Foodpanda Myanmar. When you choose
          “Get my Wrapped” on www.foodpanda.com.mm or start it from the toolbar on that site,
          it looks through the page’s readable cookies, local storage and session storage for
          your Foodpanda login token. It uses that token to request your order history directly
          from Foodpanda at mm.fd-api.com.
        </p>
        <p>
          The extension never asks for your password or saves a copy of your token. It processes the
          order response in memory and drops fields such as delivery addresses, phone numbers,
          coordinates, delivery instructions and payment-method details before saving the recap.
        </p>
      </GuideSection>
      <GuideSection title="What stays in your browser">
        <p>
          To calculate favourites, spending and ordering patterns, the extension keeps order codes,
          order dates and times, restaurant names, codes, categories and image URLs, plus dish names,
          quantities and prices. It also keeps totals, subtotals, delivery, priority, service and
          container fees, tips, savings, delivery or pickup type, and cancellation status.
        </p>
        <p>
          These purchase details can identify orders. The extension saves them with the fetch time,
          data format version, country (Myanmar) and currency (MMK) in its own local browser storage
          (<code>chrome.storage.local</code>). It builds your slides on this device. Anyone with
          access to the same browser profile may be able to see the saved recap.
        </p>
      </GuideSection>
      <GuideSection title="Network requests and sharing">
        <p>
          Foodpanda receives your token with the order-history request. When a slide shows a
          restaurant photo or logo, your browser requests the image URL supplied by Foodpanda.
          Image hosts such as images.deliveryhero.io and foodpanda.dhmedia.io can see your IP
          address and which image you requested.
        </p>
        <p>
          The developer does not receive your token or order history from the extension, sell
          your data or share it with advertisers or data brokers. The extension includes no
          analytics or tracking. Its executable code ships in the extension package.
        </p>
      </GuideSection>
      <GuideSection title="Retention and deletion">
        <p>
          The extension keeps one saved recap per browser profile with no automatic expiry.
          A new fetch replaces it, including when a network or server error leaves a partial
          result that can be saved.
        </p>
        <p>
          To delete the saved orders, remove Panda Wrapped using your browser’s extensions manager.
          You can also delete the <code>wrapped</code> entry from the extension’s local storage
          using your browser’s extension developer tools. Sign-out and clearing Foodpanda’s site
          data affect your Foodpanda session. The saved extension recap persists until you delete
          or replace it. Removing that copy leaves your orders in your Foodpanda account.
        </p>
      </GuideSection>
      <GuideSection title="Children">
        <p>
          Panda Wrapped is intended for people using their own Foodpanda account. It is not
          directed to children, and the developer does not knowingly collect personal information
          from children. A parent or guardian with a privacy concern can contact the developer.
        </p>
      </GuideSection>
      <GuideSection title="Privacy questions">
        <p>
          Email <a href="mailto:chammyae.zawaud@gmail.com">chammyae.zawaud@gmail.com</a>.
          If you write to the developer, they receive your email address and the details
          you choose to send. Please leave out login tokens and order records.
        </p>
      </GuideSection>
    </GuidePage>
  );
}
