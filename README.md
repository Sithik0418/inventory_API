# inventory_API

## Development

Run the API in watch mode during development:

```sh
npm run dev
```

The server restarts when `index.js` or one of its required JavaScript files changes. Use `npm start` to run the server without watch mode.

## Daily bill email

The daily report scheduler calls `GET /api/daily-bill-report?date=YYYY-MM-DD` and emails the previous day's bill summary table to `test` at 9:00 AM in `Asia/Kolkata`. Bill numbers are plain text; the email does not include bill detail sections or links.

1. Copy `.env.example` settings into `.env`.
2. Set `SMTP_USER` to your Gmail address and `SMTP_PASS` to a Google App Password. Do not use your regular Gmail password.
3. Set `DAILY_REPORT_TOKEN` to a long random value. The endpoint and scheduler use this shared secret.
4. Start the API with `npm start`.
5. Run `npm run daily-report:send-now` to send a one-time report, or keep `npm run daily-report` running to schedule the daily email.

The scheduler is a separate long-running process; configure your host or Windows Task Scheduler to start it after reboot. Email sending requires working Gmail SMTP credentials and network access.

## Daily expenses API

These endpoints require the same JWT authentication used by the other protected API routes:

- `GET /api/daily-expenses` retrieves all daily expenses, newest first. Add `?date=YYYY-MM-DD` to filter to a date.
- `POST /api/daily-expenses` creates an expense. Send `date` (`YYYY-MM-DD`), `category` (non-empty string, up to 150 characters), `amount` (positive, with up to two decimal places), and optionally `comments` (string or `null`).
- `PATCH /api/daily-expenses/:id` updates `date`, `category`, `amount`, `comments`, or any combination. At least one field is required.
- `DELETE /api/daily-expenses/:id` marks an expense as deleted; it does not remove the database row.

The API sets `updated_by` from the authenticated user's email. MySQL updates `updated_at` automatically. Dates are validated as real calendar dates. Deleted expenses are excluded from GET results.

## Database migrations

Run SQL migrations against the configured MySQL database. The decimal quantity migration changes `products.count` and `billing_items.count` to `DECIMAL(13, 3)` so inventory and bill quantities can include up to three decimal places. It preserves the existing `products.count` unsigned and default-zero settings. The daily expense category migration adds a nullable `category` column to `daily_expenses` so existing rows remain valid; new expenses require a category through the API. The product soft-delete migration adds `products.is_deleted`, defaulting existing products to active. Product DELETE requests mark products deleted; normal product and inventory reads exclude them.

## Purchase orders API

- `POST /api/purchase-orders` creates a purchase order and its product items in one database transaction. Each product requires `product_name`, `product_quantity`, `product_unit`, and `product_rate`; `product_amount` is calculated by the API. The request also requires `sub_total`, `total_amount`, and `updated_by`. For taxable orders, set `is_tax_applied` to `true` and include `tax_percent` and `tax_amount`. For non-taxable orders, omit those fields or set `is_tax_applied` to `false`.
- `GET /api/purchase-orders` lists non-deleted purchase orders.
- `PATCH /api/purchase-orders/:id` updates the supplied order fields. If `products` is included, it replaces the order's entire item list; item amounts are recalculated from quantity and rate. Set `is_tax_applied` to `false` to clear the tax percent and amount. Omitted fields are left unchanged.
- `DELETE /api/purchase-orders/:id` soft-deletes the order by setting `is_deleted` to `true`. Deleted orders are excluded from the order list and item lookup.
- `GET /api/purchase-orders/:id/items` retrieves the items for a purchase order, or returns `404` if the order does not exist or is deleted.