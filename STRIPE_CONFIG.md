# Stripe Configuration Guide

This guide explains how to configure your Stripe products to work seamlessly with Convex Starter Kit's automatic product sync feature.

## Overview

Convex Starter Kit automatically fetches pricing information from Stripe, including:
- Product names and descriptions
- Prices and billing intervals
- **Feature lists** (via metadata)
- **Popular badge** (via metadata)

This means you can manage all your pricing directly in Stripe without touching code!

---

## Table of Contents

1. [Creating Products in Stripe](#creating-products-in-stripe)
2. [Adding Prices to Products](#adding-prices-to-products)
3. [Configuring Product Metadata](#configuring-product-metadata)
4. [Metadata Schema Reference](#metadata-schema-reference)
5. [Complete Examples](#complete-examples)
6. [Common Mistakes](#common-mistakes)
7. [Testing Your Configuration](#testing-your-configuration)

---

## Creating Products in Stripe

### Step 1: Navigate to Products

1. Log into your [Stripe Dashboard](https://dashboard.stripe.com)
2. In the left sidebar, click **Products**
3. Click **+ Add product** button

### Step 2: Fill in Product Details

**Required Fields:**
- **Name**: The product name (e.g., "Basic", "Pro", "Enterprise")
- **Description**: A short description of the plan (e.g., "Perfect for individuals")

**Optional but Recommended:**
- **Statement descriptor**: How it appears on customer's bank statements
- **Unit label**: Leave blank for subscriptions

**Important:** Make sure **Active** is checked/enabled!

### Step 3: Save the Product

Click **Save product** - you'll now add pricing and metadata.

---

## Adding Prices to Products

Each product needs at least one price.

### Creating a Recurring Price

1. In your product page, scroll to **Pricing**
2. Click **Add another price**
3. Configure the price:
   - **Price**: Enter the amount (e.g., `9.99`)
   - **Currency**: Select your currency (e.g., `USD`)
   - **Billing period**: Choose frequency
     - `Monthly` - Billed every month
     - `Yearly` - Billed every year
     - `Weekly` - Billed every week
     - Custom intervals available
4. Click **Save price**

### Price Configuration Tips

- **Use test mode** during development (toggle in top right)
- **One default price**: Stripe will use the lowest price if multiple exist
- **Active status**: Ensure the price is marked as active
- **Trial periods**: Can be configured in advanced settings

---

## Configuring Product Metadata

This is the **most important** part for TubeFunnel integration!

### What is Metadata?

Metadata allows you to store custom key-value pairs on Stripe objects. TubeFunnel uses metadata to:
- Display feature lists on pricing cards
- Mark a product as "Most Popular"
- Store any custom data you need

### How to Add Metadata

1. Open your product in the Stripe dashboard
2. Scroll down to the **Metadata** section
3. Click **+ Add metadata**
4. Enter the key and value pairs (see below)

### Required Metadata Keys

#### 1. `features` (Required for feature display)

**Purpose**: List of features to display on the pricing card

**Format**: JSON array as a string

**Example Value:**
```json
["Unlimited videos", "Advanced analytics", "Priority support", "Custom branding"]
```

**Rules:**
- ✅ Use **double quotes** (`"`) around strings
- ✅ Wrap the entire array in square brackets `[ ]`
- ✅ Separate items with commas
- ❌ Do NOT use single quotes (`'`)
- ❌ Do NOT add extra spaces between quotes and brackets

#### 2. `popular` (Optional - for "Most Popular" badge)

**Purpose**: Marks a product to display the "Most Popular" badge

**Format**: String boolean

**Accepted Values:**
- `true` - Shows "Most Popular" badge with special styling
- `false` - No badge (default)

**Example Value:**
```
true
```

---

## Metadata Schema Reference

### Complete Metadata Structure

| Key | Type | Required | Default | Description |
|-----|------|----------|---------|-------------|
| `features` | JSON Array String | No | `[]` | List of feature bullet points |
| `popular` | String Boolean | No | `false` | Whether to show "Most Popular" badge |

### Metadata Best Practices

1. **Keep feature descriptions concise** (under 50 characters each)
2. **Limit to 5-7 features per plan** for readability
3. **Use consistent language** across all products
4. **Order features logically** (most important first)
5. **Only mark ONE product as popular** for clarity

---

## Complete Examples

### Example 1: Basic Plan

**Product Details:**
- **Name:** `Basic`
- **Description:** `Perfect for individuals getting started`
- **Price:** `$9/month`

**Metadata:**

| Key | Value |
|-----|-------|
| `features` | `["5 videos per month", "720p video quality", "Basic templates", "Email support"]` |
| `popular` | `false` |

---

### Example 2: Pro Plan (Most Popular)

**Product Details:**
- **Name:** `Pro`
- **Description:** `Best for growing businesses`
- **Price:** `$29/month`

**Metadata:**

| Key | Value |
|-----|-------|
| `features` | `["Unlimited videos", "4K video quality", "Premium templates", "Priority support", "Advanced analytics"]` |
| `popular` | `true` |

---

### Example 3: Enterprise Plan

**Product Details:**
- **Name:** `Enterprise`
- **Description:** `For large organizations with custom needs`
- **Price:** `$99/month`

**Metadata:**

| Key | Value |
|-----|-------|
| `features` | `["Everything in Pro", "Dedicated account manager", "API access", "Custom integrations", "SLA guarantee"]` |
| `popular` | `false` |

---

## Common Mistakes

### ❌ Mistake #1: Using Single Quotes

**Wrong:**
```
['Feature 1', 'Feature 2']
```

**Correct:**
```
["Feature 1", "Feature 2"]
```

---

### ❌ Mistake #2: Missing Brackets

**Wrong:**
```
"Feature 1", "Feature 2"
```

**Correct:**
```
["Feature 1", "Feature 2"]
```

---

### ❌ Mistake #3: Invalid JSON Format

**Wrong:**
```
[Feature 1, Feature 2]
```

**Correct:**
```
["Feature 1", "Feature 2"]
```

---

### ❌ Mistake #4: Popular as Boolean Instead of String

**Wrong:**
```
popular: true  (as a boolean)
```

**Correct:**
```
popular: "true"  (as a string)
```
or simply:
```
true
```

---

### ❌ Mistake #5: Inactive Products

**Problem:** Product exists but doesn't appear in app

**Solution:** Make sure the product is marked as **Active** in Stripe

---

## Testing Your Configuration

### Step 1: Validate JSON Format

Before saving metadata, validate your JSON array:

1. Copy your `features` value
2. Visit [JSONLint](https://jsonlint.com/)
3. Paste and validate
4. Fix any errors before adding to Stripe

### Step 2: Sync Products to TubeFunnel

1. Save all your product metadata in Stripe
2. Navigate to `http://localhost:3000/admin/sync-products`
3. Click **"Sync Products from Stripe"**
4. Wait for success message

### Step 3: Verify on Pricing Page

1. Navigate to `http://localhost:3000/pricing`
2. Check that:
   - ✅ All products appear
   - ✅ Prices are correct
   - ✅ Features are displayed
   - ✅ "Most Popular" badge shows on correct product
   - ✅ Descriptions are visible

### Step 4: Test Checkout Flow

1. Click **"Get started"** on a pricing card
2. Verify redirect to Stripe Checkout
3. Complete test purchase (use test card `4242 4242 4242 4242`)
4. Verify subscription appears in Stripe Dashboard

---

## Quick Reference: JSON Array Formatting

### Basic Structure
```json
["Item 1", "Item 2", "Item 3"]
```

### With Special Characters
```json
["Feature with \"quotes\"", "Feature with 'apostrophe'", "Feature 3"]
```

### Multi-word Features
```json
["Unlimited video uploads", "Priority 24/7 support", "Advanced analytics dashboard"]
```

### Comparative Features
```json
["Everything in Basic", "10x more storage", "Advanced features"]
```

---

## Environment Variables

Don't forget to set these in your Convex environment:

```bash
npx convex env set STRIPE_SECRET_KEY sk_test_...
npx convex env set STRIPE_WEBHOOK_SECRET whsec_...
```

---

## Troubleshooting

### Products Not Appearing

1. **Check product is active** in Stripe
2. **Verify price exists** and is active
3. **Re-sync products** from admin page
4. **Check Convex logs** for errors

### Features Not Displaying

1. **Validate JSON format** using JSONLint
2. **Check for typos** in metadata key name (`features` not `feature`)
3. **Use double quotes** not single quotes
4. **Re-sync after changes**

### "Most Popular" Badge Not Showing

1. **Check metadata value** is string `"true"` not boolean `true`
2. **Verify key name** is `popular` (all lowercase)
3. **Re-sync products** after adding metadata

### Prices Not Correct

1. **Check currency** matches your locale
2. **Verify amount** in Stripe (prices are in cents: 999 = $9.99)
3. **Ensure price is active** in Stripe
4. **Re-sync products**

---

## Best Practices Summary

✅ **Do:**
- Use descriptive product names
- Keep descriptions concise
- Use proper JSON formatting for features
- Mark only one product as popular
- Test with Stripe test mode first
- Sync after every change

❌ **Don't:**
- Use single quotes in JSON arrays
- Forget to mark products as active
- Add too many features (keep it scannable)
- Mark multiple products as popular
- Skip validation of JSON format

---

## Need Help?

- **Stripe Documentation**: [https://stripe.com/docs/products-prices](https://stripe.com/docs/products-prices)
- **JSON Validator**: [https://jsonlint.com/](https://jsonlint.com/)
- **Product Sync Guide**: See `STRIPE_PRODUCTS_SYNC.md`

---

## Related Documentation

- `STRIPE_PRODUCTS_SYNC.md` - Technical guide for product sync system
- `CLAUDE.md` - Project architecture and Stripe integration details
- `README.md` - General project setup and overview
