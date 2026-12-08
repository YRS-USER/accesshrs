# SEO and Search Console deployment notes

## Before deployment

1. Upload the site pages and assets to the document root for `https://accesshrs.com/` so the canonical URLs in each page match the public URLs.
2. Ensure `robots.txt` and `sitemap.xml` are available at the site root. The sitemap lists the five main pages and the two legal pages.
3. Confirm the privacy and terms review notes with the business owner and legal counsel before publishing those pages as final policy statements.

## Google Search Console

The public website does not reveal whether an owner has already verified it in Google Search Console. That status can only be checked from an account that has access to the property. No Search Console verification token was supplied, so no verification meta tag has been invented or added.

To set up or check the property:

1. Sign in to Google Search Console with the company-owned Google account.
2. Check whether the Domain property `accesshrs.com` already exists. If it does, review its Owners and Users before creating another property.
3. If the property does not exist, add `accesshrs.com` as a Domain property and verify it with the DNS TXT record Google supplies. A URL-prefix property for `https://accesshrs.com/` may instead be verified using the actual HTML meta token Google supplies or another offered method.
4. Once verified and the updated site is deployed, open **Sitemaps**, submit `sitemap.xml`, and review the reported fetch and processing status.
5. Use URL Inspection on the Home, About, Services, Sectors, Contact, Privacy Policy, and Terms pages to request crawling and review canonical/indexing status.

The sitemap is a discovery hint; submission does not guarantee indexing. Google may choose its own title links and snippets after recrawling.

## Implementation notes

- Page metadata and canonical URLs are maintained in each page's `<head>`.
- Keyword targeting is based on the services, sectors, and regions already stated on the site. It is relevance-first; no search-volume or ranking claims are assumed.

| Page | Main search intent and phrases reflected in its metadata/content |
| --- | --- |
| Home | international recruitment and staffing solutions; permanent, temporary, and contract recruitment; India and UAE |
| About | recruitment and HR consulting; global recruitment business centres |
| Services | healthcare staffing, executive search, international recruitment, RPO, staffing solutions, training, software development, banking and insurance recruitment |
| Sectors | healthcare, oil and gas, retail and hospitality, banking and finance, information technology, engineering recruitment |
| Contact | Access International contact; employer staffing enquiries; candidate CV submission |
| Privacy Policy | employer enquiry and candidate CV data handling |
| Terms & Conditions | Access International website terms and recruitment service information |

- Meta keywords are set on each page at the owner's request. Google does not use them for ranking.
- No social media profile URLs have been supplied, so none are linked and no `sameAs` is in the structured data.
- Organization, WebSite, and WebPage JSON-LD are included. The FAQ uses native `<details>` accordion markup but no FAQPage JSON-LD: Google currently limits FAQ rich results to well-known authoritative government and health sites.
- The existing public property and Google Search Console account were not accessible from this local project, so deployment and ownership status still need to be checked by the site owner.

## References

- [Google Search Console sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google robots.txt guidance](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google FAQ rich-result changes](https://developers.google.com/search/blog/2023/08/howto-faq-changes)
