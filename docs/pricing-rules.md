# Pricing rules

Owner: Growth team. Engineering implements these in `src/pricing/`.

## Order of operations

1. **Subtotal**: sum of unit price × quantity for every line.
2. **Discount**: at most one coupon per cart, applied to the subtotal.
3. **Merchandise total**: subtotal minus discount.
4. **Shipping**: see below.
5. **Tax**: state sales tax on the merchandise total. Shipping is not taxed.
6. **Grand total**: merchandise total + shipping + tax.

## Shipping

| Method   | Price  | Notes |
|----------|--------|-------|
| Standard | $5.99  | Free on qualifying orders (below) |
| Express  | $14.99 | Never free |

- **Free standard shipping** on orders of $50 or more. The $50 is measured on the merchandise total,
  after any coupon. An order of exactly $50.00 ships free.
- Alaska and Hawaii add a $10.00 remote surcharge to every shipment, free or not.

Storefront banner copy (from Marketing, Oct 2026):

> Free shipping on orders of $50 or more

## Coupons

| Code     | Discount | Minimum subtotal | Expires     |
|----------|----------|------------------|-------------|
| SAVE10   | 10% off  | none             | never       |
| WELCOME5 | $5 off   | $40              | never       |
| SUMMER25 | 25% off  | none             | 1 Sep 2026  |
