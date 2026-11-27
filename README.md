# Fuuz app template

Start a Fuuz application you will list on the **Fuuz app marketplace**. Every app built from
this template has three branches, one per environment, and each branch carries the listing for
that environment in `fuuz-app.json`.

## Start your app

1. Click **Use this template** above, and tick **Include all branches**: you need `build`, `qa`
   and `production`, not just the default branch.
2. In each branch, fill in `fuuz-app.json` for that environment (below).
3. Push. A check runs on every push and pull request to an environment branch and tells you what
   the listing still needs.

## The three branches

| Branch | What it is | Its `fuuz-app.json` |
|---|---|---|
| `build` | Where the app is built, on your build tenant | `"environment": "build"`, the build tenant, usually `"status": "in-development"` |
| `qa` | The copy being tested, on your QA tenant | `"environment": "qa"`, the QA tenant, usually `"status": "in-review"` |
| `production` | What customers install, on your production tenant | `"environment": "production"`, the production tenant, `"status": "published"` once listed |

Each branch is its own environment, with its own listing. They are not promoted into one
another automatically: what goes to `qa` or `production`, and when, is your choice. Keep `id`
the same on every branch: it is how the marketplace knows the three are one app.

## `fuuz-app.json`

```json
{
  "$schema": "./fuuz-app.schema.json",
  "schemaVersion": 1,
  "id": "work-order-tracking",
  "name": "Work Order Tracking",
  "summary": "Plan, start and close work orders on the shop floor, with labor and scrap.",
  "description": "Longer description, in Markdown.",
  "category": "MES",
  "tags": ["work orders", "labor", "scrap"],
  "version": "1.2.0",
  "environment": "production",
  "fuuz": { "enterprise": "acme", "environment": "acme", "tenant": "acmeProduction", "minPlatformVersion": "2026.8" },
  "status": "published",
  "publisher": { "name": "Acme Manufacturing", "url": "https://acme.example", "email": "apps@acme.example" },
  "support": { "url": "https://acme.example/support", "email": "support@acme.example" },
  "license": "Proprietary",
  "media": { "icon": "media/icon.png", "screenshots": ["media/board.png"] },
  "contents": { "dataModels": ["WorkOrder"], "flows": ["closeWorkOrder"], "screens": ["Work Order Board"] },
  "releaseNotes": "Scrap reasons on close."
}
```

| Field | Required | What it is |
|---|---|---|
| `id` | yes | The app's stable id, the same on every branch: lowercase letters, digits, hyphens |
| `name`, `summary` | yes | What the listing shows: the name, and one sentence on what the app does and for whom |
| `version` | yes | This environment's version, semantic (`1.2.0`) |
| `environment` | yes | `build`, `qa` or `production`; must match the branch |
| `fuuz.enterprise`, `fuuz.tenant` | yes | Where this environment's app runs (the tenant id, not its display name) |
| `status` | yes | `in-development`, `in-review`, `published` or `deprecated` |
| `publisher.name` | yes | Who publishes the app |
| `description`, `category`, `tags`, `support`, `license`, `homepage`, `media`, `contents`, `releaseNotes` | no | More for the listing |

`fuuz-app.schema.json` describes every field, so editors that read JSON Schema check the file as
you type. `node scripts/check-fuuz-app.mjs` runs the same check as the workflow, locally.

## Building the app

With **Fuuz for VS Code**, open your copy of this repository and connect your build tenant. Specs
(`.fuuz/specs`), steering (`.fuuz/steering`) and the agent harness work in any branch; build on
`build`, and bring what is ready to `qa` and `production` yourself.
