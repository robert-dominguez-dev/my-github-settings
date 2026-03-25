---
description: Migrate GitLab CI/CD pipeline from legacy to new component-based setup
agent: manager
model: github-copilot/claude-opus-4.6
---

Your task is to migrate a GitLab CI/CD pipeline from the legacy `branka/infra/pipes` template-based setup to the new `banka/shared/cicd/pipelines` component-based setup.

# Your tasks are:

## Prompt for GitLab repository
- Prompt the user for a link to a GitLab repository to migrate. After the user provides the link, clone the repository to the current working directory using the repository name from GitLab. If the repository is already cloned, use the existing directory. All subsequent work will be in this directory.

## Prepare branch
- Check out the default branch. Use `glab` CLI to find out which one it is. Pull latest changes.
- Create a branch named `feature/PTS-937_migrate-pipeline-to-components`. If the branch already exists, check it out and validate the migration state.

## Analyze the current pipeline
**MANDATORY** Read and understand the current `.gitlab-ci.yml` before making any changes.

Identify which legacy templates are included. The legacy setup uses `include` directives referencing the `branka/infra/pipes` project:

```yaml
# Legacy pattern - includes from branka/infra/pipes
include:
  - project: 'branka/infra/pipes'
    file: 'gitlab-ci-template-chart.yml'       # service without dbinit
  - project: 'branka/infra/pipes'
    file: 'gitlab-ci-feature-template.yml'      # feature branch builds
  - project: 'branka/infra/pipes'
    file: 'gitlab-ci-template-dbinit-chart.yml' # service with dbinit
  - project: 'branka/infra/pipes'
    file: 'gitlab-ci-template.yml'              # basic template without charts
  - project: 'branka/infra/pipes'
    file: 'gitlab-ci-templateDBINIT.yml'        # basic template with dbinit
```

Also identify:
1. Whether the service has a `db-init` module (check for `db-init/` directory or dbinit references in old templates)
2. Whether the service uses test containers / Docker-in-Docker (check for `dind` services, `DOCKER_HOST=tcp://localhost:2375`, or test containers dependencies in `build.gradle.kts`)
3. Custom `variables:` block (especially `BUILDER_JDK_IMAGE` and `BUILDER_JDK_VERSION`)
4. Custom `stages:` definitions
5. Any locally defined jobs in `.gitlab-ci.yml` (jobs not coming from the included templates)
6. Any local `jobs/` directory with custom job definitions (e.g., `jobs/setup-builder-image.yaml`)

## Determine the correct new pipeline component

Based on the analysis, select the appropriate new pipeline component. The decision matrix is:

| Has db-init? | Uses test containers/dind? | Component to use |
|---|---|---|
| No | No | `gitlab-ci-pipeline-general` |
| No | Yes | `gitlab-ci-pipeline-general-dind` |
| Yes | No | `gitlab-ci-pipeline-dbinit` |
| Yes | Yes | `gitlab-ci-pipeline-dbinit-dind` |

## Replace `.gitlab-ci.yml`

Replace the entire `.gitlab-ci.yml` content with the new component-based setup.

### New format structure

The new `.gitlab-ci.yml` must contain:
1. An `include:` block with the pipeline component reference
2. A `stages:` block

### Basic example (no db-init, no test containers):

```yaml
include:
  - component: $CI_SERVER_FQDN/banka/shared/cicd/pipelines/gitlab-ci-pipeline-general@1

stages:
  - build
  - scan
  - docker_build
  - deploy_lab
```

### Example with JDK version override:

```yaml
include:
  - component: $CI_SERVER_FQDN/banka/shared/cicd/pipelines/gitlab-ci-pipeline-general@1
    inputs:
      builder_jdk_version: "17"

stages:
  - build
  - scan
  - docker_build
  - deploy_lab
```

### Example with db-init and test containers:

```yaml
include:
  - component: $CI_SERVER_FQDN/banka/shared/cicd/pipelines/gitlab-ci-pipeline-dbinit-dind@1

stages:
  - build
  - scan
  - docker_build
  - deploy_lab
```

### Key differences from legacy to new

1. **Include mechanism changes**: Legacy uses `project`/`file` references to `branka/infra/pipes`. New uses `component` references to `$CI_SERVER_FQDN/banka/shared/cicd/pipelines/<component-name>@1`.

2. **No more separate feature template**: The legacy setup required a separate include for feature branch builds (`gitlab-ci-feature-template.yml`). The new pipeline components handle both tag builds and branch/MR builds internally with proper rules.

3. **No more custom variables block**: The legacy setup often required custom `variables:` for `BUILDER_JDK_IMAGE` and `BUILDER_JDK_VERSION`. The new components handle JDK image selection internally via the `setup-builder-image` sub-component. JDK version is controlled by the `builder_jdk_version` input on the pipeline component (defaults to `"11"` if not specified). To override, either pass `inputs: builder_jdk_version: "17"` in the `include:` block, or set the `BUILDER_JDK_VERSION` CI/CD variable in GitLab project settings. You do NOT need to set `BUILDER_JDK_IMAGE` anymore.

4. **No more local `jobs/` directory**: The legacy setup sometimes included a local `jobs/setup-builder-image.yaml`. This is no longer needed as the new components include `setup-builder-image` internally.

5. **Stages are simplified**: The standard stages are `build`, `scan`, `docker_build`, `deploy_lab`. The old `charts` stage is no longer needed (Helm chart generation was replaced by ArgoCD-based deployment). The `scan` stage is new and supports security scanning.

6. **Registry and credentials**: The new components use Vault-based registry access (via `registry-access` sub-component) instead of direct `HARBOR_USER`/`HARBOR_PASS`/`HARBOR_PID_USER`/`HARBOR_OCI_PASS` variables. No changes needed in `.gitlab-ci.yml` for this.

7. **Deployment**: The new `argo-cd-deploy` sub-component replaces the old `argo_aws_deploy`, `argo_aws_uhc_deploy`, and `argo_oci_deploy` jobs. It uses a `services.yaml` file in a deployment repo instead of Helm chart museum + ArgoCD direct patching.

8. **Build rules changed**:
   - Tag builds: `$CI_COMMIT_TAG =~ /^\d+\.\d+\.\d+(-.*)?$/` (slightly broader than legacy)
   - Branch builds: `$CI_PIPELINE_SOURCE == "merge_request_event"` (MR-based instead of branch-name-pattern-based)
   - Default branch builds: `$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH` (replaces `only: refs: dev/main`)
   - Docker branch builds: `$CI_COMMIT_BRANCH =~ /^(feat|feature|bug|release|hotfix|fix)/ && $CI_COMMIT_MESSAGE =~ /DEPLOY/` (same pattern as legacy feature template)
   - ArgoCD deploy rules: Semver tag → automatic; semver-with-suffix tag → manual; `NO_RUN` variable → manual

## Handle custom variables

- If the legacy `.gitlab-ci.yml` defines `BUILDER_JDK_VERSION` in the `variables:` block, note the value. If it's anything other than `11` (the default), pass it as an input to the pipeline component: `inputs: builder_jdk_version: "17"` (or `"21"`). Alternatively, inform the user that they can set a CI/CD variable `BUILDER_JDK_VERSION` in GitLab project settings. If the value is `11`, no action needed (it's the default).
- If the legacy `.gitlab-ci.yml` defines `BUILDER_JDK_IMAGE`, this is no longer needed at all. The new `setup-builder-image` component resolves the image from `BUILDER_JDK_VERSION` automatically.
- Remove any other variables that were only needed for the legacy pipeline infrastructure (e.g., `GRADLE_OPTS` is defined in the component templates).

## Clean up obsolete files

- Delete `jobs/setup-builder-image.yaml` if it exists (functionality is now in the pipeline component).
- Delete any other local job files in `jobs/` directory that are superseded by the new pipeline components.
- If the `jobs/` directory is empty after cleanup, delete it.

## Optional: Add renovate component

If the project should have automated dependency updates, add the renovate component:

```yaml
include:
  - component: $CI_SERVER_FQDN/banka/shared/cicd/pipelines/gitlab-ci-pipeline-general@1
  - component: $CI_SERVER_FQDN/banka/shared/cicd/pipelines/renovate@1

stages:
  - build
  - scan
  - docker_build
  - deploy_lab
  - renovate
```

Ask the user if they want to include renovate. If yes, add the `renovate` stage and include.

## Commit changes
**MANDATORY** Delegate to @build subagent.
- Create a commit with message: `chore: PTS-937 migrate CI/CD pipeline to component-based setup`

## Verify pipeline syntax
**MANDATORY** Delegate to @build subagent.
- Run `glab ci lint` to validate the new `.gitlab-ci.yml` syntax. If it fails, fix the issues and recommit.

## Create merge request
- Create merge request according to the [Merge request creation rules](#merge-request-creation-rules)

## Finish
- Print a summary containing:
  - Current date and time
  - Service name
  - Old pipeline templates that were replaced
  - New pipeline component(s) being used
  - List of deleted files (if any)
  - Any manual steps the user needs to perform (e.g., setting `BUILDER_JDK_VERSION` CI/CD variable)
  - Link to the merge request
- Serialize the summary to markdown file in the current folder. The file will have the same name as the cloned repository folder name.
---

# Merge request creation rules

- Remember to use appropriate skills for this step. The skills might be loaded early in the context.

- Merge request title: `chore: PTS-937 migrate CI/CD pipeline to component-based setup`

- Merge request description should contain:
  - Summary of what changed
  - Old templates that were removed
  - New component(s) being used
  - Any required manual steps (CI/CD variables to set, etc.)

---

# Reference: New pipeline component architecture

The new pipelines live in the GitLab CI/CD component catalog at `banka/shared/cicd/pipelines`.

## Available pipeline components

| Component | Description |
|---|---|
| `gitlab-ci-pipeline-general` | Service without db-init, without test containers |
| `gitlab-ci-pipeline-general-dind` | Service without db-init, with test containers (Docker-in-Docker) |
| `gitlab-ci-pipeline-dbinit` | Service with db-init, without test containers |
| `gitlab-ci-pipeline-dbinit-dind` | Service with db-init, with test containers (Docker-in-Docker) |
| `renovate` | Automated dependency update via Renovate |

## Pipeline component inputs

All four pipeline components accept these inputs (specified via `inputs:` in the `include:` block):

| Input | Default | Description |
|---|---|---|
| `builder_jdk_version` | `"11"` | JDK version for the build (`"11"`, `"17"`, or `"21"`) |
| `registry_project` | `""` | Override the registry project path |
| `runner_tags_build` | `"aws-runner"` or `"test-containers"` | Runner tags for build jobs (varies by variant) |
| `runner_tags_default` | `"k8s-runner"` | Runner tags for default jobs |
| `runner_tags_deploy` | `"k8s-runner"` | Runner tags for deploy jobs |
| `runner_tags_docker_build` | `"k8s-runner"` | Runner tags for Docker build jobs |

Note: The `runner_tags_build` default is `"aws-runner"` for `general` and `dbinit` variants, and `"test-containers"` for `general-dind` and `dbinit-dind` variants. Other runner tag defaults are the same across all variants.

## What each pipeline component includes internally

Each pipeline component is a composition of sub-components:

- **setup-builder-image**: Resolves JDK image from `BUILDER_JDK_VERSION` variable (supports `11`, `17`, `21`). Runs in `.pre` stage.
- **gradle-build-full** (or **gradle-build-dind-full** for dind variants): Handles Gradle builds for tags, branches (MR events), and default branch. Creates three separate build jobs: `gradle_build_tag`, `gradle_build_branch`, and `gradle_build_dev` — each with its own rules. Tag builds include `artifactoryPublish`. Dev builds accept a `gradle_options_dev` input (default: `--info clean build`). Automatically handles test coverage reports via `test-coverage` sub-component.
- **docker-build-full**: Builds Docker images using Kaniko. Handles both tag builds and feature branch builds (with `DEPLOY` in commit message).
- **argo-cd-deploy**: Deploys to dev environment via ArgoCD by updating `services.yaml` in the deployment repo.
- **harbor-add-label**: Adds lifecycle labels to Harbor images.
- **wso2-job-v2**: Handles WSO2 API gateway artifact builds.
- **generate-buildtime-info** / **upload-buildtime-info**: Build metadata tracking.

## Comparison of sub-component usage

| Sub-component | `general` | `general-dind` | `dbinit` | `dbinit-dind` |
|---|---|---|---|---|
| gradle-build-full | ✓ | | ✓ (with db-init artifacts) | |
| gradle-build-dind-full | | ✓ | | ✓ (with db-init artifacts) |
| docker-build-full | ✓ | ✓ | ✓ | ✓ |
| argo-cd-deploy | ✓ | ✓ | ✓ | ✓ |
| harbor-add-label | ✓ | ✓ | ✓ | ✓ |
| Runner tags for build | `aws-runner` | `test-containers` | `aws-runner` | `test-containers` |

## Standalone components (not part of the four pipeline variants)

| Component | Description |
|---|---|
| `docker-build-podman` | Alternative Docker build using Podman for multi-arch builds. Not included in the standard pipeline components — use only if specifically needed. |

---

# Reference: Legacy pipeline architecture

The legacy pipelines live in `branka/infra/pipes` and use GitLab's `include: project/file` mechanism.

## Legacy template files

| Template | Description |
|---|---|
| `gitlab-ci-template.yml` | Basic service (no charts, no dbinit) |
| `gitlab-ci-template-chart.yml` | Service with Helm charts (no dbinit) |
| `gitlab-ci-templateDBINIT.yml` | Service with dbinit (no charts) |
| `gitlab-ci-template-dbinit-chart.yml` | Service with dbinit and Helm charts |
| `gitlab-ci-feature-template.yml` | Feature branch builds (always needed alongside main template) |

## Key characteristics of legacy pipelines
- Used `only: tags` / `only: refs: dev` for triggering (not `rules:`)
- Required manual registry credential setup via `HARBOR_USER`, `HARBOR_PASS`, `HARBOR_PID_USER`, `HARBOR_OCI_PASS`
- Used `k8s-runner-oci` runner tag
- Required `BUILDER_JDK_IMAGE` variable to be set (either via CI/CD variables or local `jobs/setup-builder-image.yaml`)
- Had separate Helm chart generation and push (`helm_generate` job + `charts` stage)
- Had separate ArgoCD deploy jobs for different deployment strategies (`argo_oci_deploy`, `argo_aws_deploy`, `argo_aws_uhc_deploy`)
- Feature branch Docker builds required `DEPLOY` keyword in commit message (this behavior is preserved in new components)
