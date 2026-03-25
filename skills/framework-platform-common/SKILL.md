---
name: framework-platform-common
description: |
  Detailed instructions for interacting with platform-common framework. 
  Use when:
    - `cz.pbktechnology.platform.common` is referenced in at least one `build.gradle.kts`
    - package starting with `cz.pbktechnology.platform` is referenced anywhere in code 
    - user mentions `platform-common` (in any form)
---

# Documentation

To access documentation/source code, use `glab` (Gitlab CLI).
The source code is available in this repository https://gitlab.pbk-lab.tech/banka/shared/platform/platform-common. 

Make sure you are accessing the correct revision/tag.
Use value from `platformCommon` property defined in `gradle.properties`. 
The tag is the same as the value of the property (it isn't prefixed with `v`).

# Gradle plugin

Not all services have a platform Gradle plugin.
You check if they use it by searching for `cz.pbktechnology.platform.common.gradle-plugin.<name>` in the
`build.gradle.kts` files.

## Ktlint

Gradle plugin automatically configures Ktlint.
Useful Gradle tasks:

- `ktlintFormat` auto fixes all issues that are auto fixable

