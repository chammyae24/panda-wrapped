# Panda Wrapped store submissions

## Chrome Web Store

**Name** — Panda Wrapped (unofficial)

**Summary** — Turn your Foodpanda Myanmar order history into a personal recap of favourite dishes, restaurants and spending.

**Description**

Open Foodpanda Myanmar in Chrome, sign in and choose “Get my Wrapped”. This unofficial extension uses your existing login token to request your order history directly from Foodpanda. Your browser turns those orders into a slide deck. Choose a year or All time to see your favourite dishes, top restaurants and spending in MMK.

Your browser saves order codes, restaurant and dish details, prices, fees and dates locally. The extension discards delivery addresses, phone numbers and payment-method details before saving. Restaurant photos and logos load from URLs supplied by Foodpanda. The image hosts can see your IP address. The developer does not receive your order history. Remove the extension to delete the local copy.

**Category** — Shopping

**Single purpose** — Generate and display a personal recap from the user’s own Foodpanda Myanmar order history.

## Microsoft Edge Add-ons

**Name** — Panda Wrapped (unofficial)

**Summary** — Discover your most-ordered dishes, favourite restaurants and spending on Foodpanda Myanmar in a personal slide deck.

**Description**

Which restaurant did you return to most? Open www.foodpanda.com.mm in Edge and choose “Get my Wrapped” to find out. Panda Wrapped is an unofficial extension that uses your existing Foodpanda login token to retrieve your orders from Foodpanda. Use the arrow keys to move through the slides for one year, or choose All time to see the full picture.

Order codes, dishes, restaurants, dates, prices and fees stay in the extension’s local storage. It leaves out delivery addresses, phone numbers and payment-method details when it saves orders. Foodpanda supplies the restaurant images, and their hosts can see your IP address when they load. Remove the extension from Edge to erase its saved copy.

**Category** — Shopping

**Single purpose** — Generate and display a personal recap from the user’s own Foodpanda Myanmar order history.

## Firefox Add-ons (AMO)

**Name** — Panda Wrapped (unofficial)

**Summary** — Explore your Foodpanda Myanmar orders in Firefox with a recap of favourite dishes, restaurants and spending by year.

**Description**

Panda Wrapped is an unofficial add-on for people who order on Foodpanda Myanmar. Sign in on www.foodpanda.com.mm and choose “Get my Wrapped”. The add-on sends your existing Foodpanda login token to Foodpanda’s Myanmar order-history service so it can retrieve your orders. Firefox builds the slides from the returned records.

Explore your spending in MMK and the dishes and restaurants you come back to. Firefox keeps order codes, dates, purchase details and fees in the add-on’s local storage. It discards delivery addresses, phone numbers and payment-method details before saving. Restaurant image hosts receive your IP address when Firefox requests the images. Removing the add-on deletes your local recap.

**Category** — Shopping

**Single purpose** — Generate and display a personal recap from the user’s own Foodpanda Myanmar order history.

**Package declaration** — Add-on ID `panda-wrapped@chammyae24`. The packaging script sets desktop Firefox 140 and Android Firefox 142 as minimum versions, uses a background event page, and declares `browser_specific_settings.gecko.data_collection_permissions.required` as `["none"]`. Review this declaration before submission. The developer receives no order history, but the add-on explicitly transmits an authentication credential to Foodpanda and requests restaurant images from remote hosts. Mozilla’s data-transmission guidance covers handling outside the local browser. [Firefox built-in data consent](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)

## Permission justifications for all three stores

| Manifest entry | Reviewer justification and scope |
| --- | --- |
| `storage` | Saves the cleaned orders and fetch metadata under the `wrapped` key in `chrome.storage.local`. The extension’s results tab reads that key to display the recap. There is no sync-storage use. |
| `https://*.foodpanda.com.mm/*` | Grants access to the Foodpanda Myanmar site for the launcher, signed-in session lookup and toolbar action. The declared host pattern covers the domain and its subdomains. The content script is registered only on `https://www.foodpanda.com.mm/*`. The implementation currently uses only the www site. |
| `https://mm.fd-api.com/*` | Identifies Foodpanda Myanmar’s API host. Each user-initiated fetch sends the user’s Foodpanda bearer token directly to the order-history endpoint and pages through the results. |
| `https://images.deliveryhero.io/*` | Listed for restaurant artwork. A slide can request a restaurant photo or logo from this host, exposing the image URL and the viewer’s IP address to the host. |
| `https://foodpanda.dhmedia.io/*` | Listed for Foodpanda restaurant media served by this second image host. It can likewise see which image was requested and the viewer’s IP address. |

The deck renders ordinary image elements using URLs from the order response. These image loads do not themselves require privileged host access, and the code does not restrict image URLs to the two listed hosts. Review the two image permissions and the Foodpanda subdomain wildcard against the stores’ minimum-permission requirements.

## Chrome privacy practices

**Single purpose and permissions** — Use the Chrome single-purpose statement and permission justifications above.

**Remote code** — No. All executable code used by the extension ships in its package. The API supplies data and the image hosts serve artwork.

**Data usage** — Disclose these categories. Chrome requires disclosure of local processing as well as transmission. [Chrome Web Store user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)

| Dashboard category | Answer | Handling |
| --- | --- | --- |
| Personally identifiable information | Yes | Raw order records can contain phone numbers and delivery addresses. The extension processes the response in memory and omits those fields from storage. Order codes remain in the saved recap. |
| Financial and payment information | Yes | The extension keeps purchase history, item prices, order totals, fees, savings and tips to calculate the recap. Payment-method fields in the raw response are discarded. |
| Authentication information | Yes | On request, the extension looks in the page’s readable cookies and web storage for the login token and sends it to Foodpanda’s API. It does not persist the token. |
| Location | Yes | The raw response can include addresses and coordinates, which are discarded. Requests to the order API and restaurant image hosts also expose the connection’s IP address. |
| Website content | Yes | The extension reads cookie and web-storage values on the Foodpanda Myanmar page and processes Foodpanda’s order-history response to build the slides. |
| Health information | No | The extension has no health-data feature. |
| Personal communications | No | The extension does not read email, text messages or chats. Users may separately email support. |
| Web history | No | The extension does not collect a browsing history. |
| User activity | No | The extension does not record interactions for tracking or analytics. |

Affirm all three limited-use certifications. The developer does not sell or transfer user data to third parties outside permitted uses, use or transfer it for purposes unrelated to the single purpose, or use or transfer it for creditworthiness or lending. Order retrieval and remote artwork are the network uses described above. There are no ads or analytics.

## Reviewer notes for all three stores

**Privacy policy URL** — `https://<your-domain>/privacy`. Replace the placeholder with the public HTTPS policy URL before submitting.

**Support** — chammyae.zawaud@gmail.com

**Store images** — Screenshots and promotional images for all three stores will be produced later.

**Rebuild** — Use Node.js 22.12 or later, npm, Git and the system `zip` command. Start in the repository root. When rebuilding from an extracted AMO source archive outside a Git checkout, run `git init` first. The packager uses `git ls-files` to enumerate tracked and non-ignored source files.

```sh
npm install
npm run package:ext
```

The output directory is `apps/extension/release/`.

| Store | Files |
| --- | --- |
| Chrome Web Store | Upload `panda-wrapped-<version>-chrome.zip`. To test locally, extract it and load the folder with Developer mode → Load unpacked. |
| Microsoft Edge Add-ons | Upload the same `panda-wrapped-<version>-chrome.zip`. Edge also supports Load unpacked for local review. |
| Firefox Add-ons | Upload `panda-wrapped-<version>-firefox.zip` and supply `panda-wrapped-<version>-source.zip` as the reviewer source. For local review, temporarily load `release/firefox/manifest.json` via `about:debugging`. Normal installations use AMO or a Mozilla-signed XPI. |

**Functional review**

1. Install the extension and open or reload `https://www.foodpanda.com.mm/`. For a populated recap, use your own authorized Foodpanda Myanmar account with order history. Without a signed-in session, the on-page button prompts you to log in.
2. Select **Get my Wrapped** on the page. The toolbar action starts the same fetch on the supported site. From another site it opens Foodpanda Myanmar. Keep the Foodpanda tab open during retrieval.
3. The recap opens in a new extension tab. Choose an available year or **All time**. Cancelled orders are excluded from the statistics. A fetch is bounded at 200 pages of 20 orders, and some interrupted fetches save partial results.
4. Inspect extension local storage for the `wrapped` key. It contains one snapshot per browser profile, including order codes, purchase details and the fetch time. Signing out or clearing Foodpanda’s site data leaves it in place. Remove the extension or clear that extension storage entry to delete it.
