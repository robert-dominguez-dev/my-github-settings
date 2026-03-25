---
name: workflow-api-catalog
description: |
  Workflow for working with the central API catalog (poc-gitlab-api-catalog).
  Use when:
    - user mentions "api catalog", "spec", "new API version", "API change"
    - API changes are needed (new endpoint, new model, version bump)
---

# API Catalog

Central repository for all API specifications across all services.

- **GitLab:** https://gitlab.pbk-lab.tech/banka/shared/poc-gitlab-api-catalog
- **SSH:** `git@gitlab.pbk-lab.tech:banka/shared/poc-gitlab-api-catalog.git`
- **Default branch:** `dev`

## ⚠️ Key Rule

NEVER modify API specs directly in a service repository.
All spec changes belong in the api-catalog. The service repository only receives generated files.

## Workflow: How to Change an API

### 1. Create a branch in the service repository (local only, no push)

```bash
git checkout -b <branch-name>
```

### 2. Clone the api-catalog into a unique temp directory

```bash
CATALOG_DIR="${TMPDIR:-${TMP:-${TEMP:-/tmp}}}/api-catalog-$(basename $(git rev-parse --show-toplevel))-$(git branch --show-current)"
git clone git@gitlab.pbk-lab.tech:banka/shared/poc-gitlab-api-catalog.git "$CATALOG_DIR"
```

If it already exists:
```bash
git -C "$CATALOG_DIR" fetch && git -C "$CATALOG_DIR" checkout dev && git -C "$CATALOG_DIR" pull
```

### 3. Create a branch in the catalog with the SAME name as in the service repository

```bash
git -C "$CATALOG_DIR" checkout -b <same-branch-name-as-service>
```

### 4. Copy spec to a new version and update the header

Never modify the old spec — always copy it to a new file with a higher minor version:

```bash
# Example: accounts 10.3 → 10.4
cp openapi/<group>/<service>/<spec>-10.3.yaml \
   openapi/<group>/<service>/<spec>-10.4.yaml
```

In the new spec file, update:
- `info.version` — e.g. `"10.3"` → `"10.4"`
- `info.contact.name` — to the current author
- `info.contact.email` — to the current author's email

### 5. Edit the spec and update `serviceGraph.yaml`

- Make the desired API changes in the new spec file
- In `serviceGraph.yaml`, update the version reference in the `servers` or `clients` section of the relevant repository entry

### 6. Commit in the catalog (local only, no push)

```bash
git -C "$CATALOG_DIR" add .
git -C "$CATALOG_DIR" commit -m "feat: TICKET-XXXX <description>"
```

### 7. Propagate spec changes to the service repository locally

Use the catalog's `pushOpenApi.sh` script to propagate files locally (no remote involved):

```bash
bash "$CATALOG_DIR/pushOpenApi.sh" \
  -r <absolute-path-to-service-repo> \
  -b <branch-name> \
  -o <service-openapi-subfolder>
```

The script clones the service repo locally, copies the spec files, and pushes back to the local repo.

### 8. Pull the propagated changes into the service working directory

```bash
git pull
```

This brings in the auto-generated commit (`chore: Automatic API update`) with the new spec files, `clients.conf`, `servers.conf`, etc.

### 9. Implement the required changes in the service repository

Now implement the actual feature code:
- Mappers (mapping new API models to/from internal models)
- Adapters (new endpoints, new client calls)
- Tests
- CHANGELOG.md entry

### 10. Commit in the service repository

```bash
git add .
git commit -m "feat: TICKET-XXXX <description>"
```

### 11. If the API is exposed via WSO2 (gateway), update `gateway.yaml`

Update the spec version reference in `gateway.yaml`. Without this, the `validateGatewayYaml` Gradle task will fail.

Skip this step for service-to-service APIs that are not exposed through the gateway.

### 12. Push both branches to remote

```bash
# Push catalog
git -C "$CATALOG_DIR" push -u origin <branch-name>

# Push service
git push -u origin <branch-name>
```

The remote pipeline will detect there is nothing to commit and will not make any changes. ✅

### 13. Create MRs

- Create MR in api-catalog (target: `dev`)
- Create MR in service repository (target: `dev`)
- Set the api-catalog MR as a **blocking prerequisite** for the service MR
- The api-catalog MR must be merged **first**

## API Evolution Rules

- Confluence: https://projektpb.atlassian.net/wiki/spaces/COD/pages/3117023248
- Confluence: https://projektpb.atlassian.net/wiki/spaces/COD/pages/2982150222

Key principles:
- ✅ Never modify old spec → copy to new with higher minor version
- ✅ Requests can be extended: new optional fields, new types
- ✅ Consumers must ignore unknown fields
- ❌ Breaking changes must go through deprecation + new spec part
