# IGM Affiliate Marketing

Phase 5 adds a first-party affiliate campaign workflow.

## Member affiliate centre
- Route: `/affiliate`
- Members can request the Affiliate role.
- Approved affiliates can discover active campaigns and apply.
- Business owners review applications; approval creates a unique 20-character referral code.
- Referral links route through `/go/[code]`, where IGM records a click before redirecting to the campaign destination.
- Affiliates can view their applications, links, click totals and submitted conversion records.

## Business campaign centre
- Route: `/business/affiliates`
- Active Business-role members can publish campaigns for businesses they own.
- Campaigns require platform-owner review before appearing publicly.
- Businesses can approve/reject affiliate applications.
- Businesses can manually attribute and submit a sale against an affiliate link. The database calculates the commission from the campaign terms.
- Businesses can review submitted conversion records.

## Owner moderation
- Route: `/owner/affiliates`
- Platform owner reviews pending campaigns and checks campaign destination URLs and commission terms.

## Payment boundary
This release does not connect a payment provider, automatically attribute a customer purchase to a prior click, post commissions to the financial ledger, or issue payouts. Conversion records are manually attributed by the business and approval is a reporting decision only. No money movement occurs.
