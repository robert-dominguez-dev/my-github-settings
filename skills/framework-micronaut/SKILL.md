---
name: framework-micronaut
description: |
  Detailed instructions for interacting with Micronaut framework. 
  Use when:
    - `micronaut` is referenced in at least one `build.gradle.kts`
    - package starting with `io.micronaut` is referenced anywhere in code
    - user mentions Micronaut
---

# Documentation

You can access Micronaut documentation here https://docs.micronaut.io.
Make sure to read correct version.
If you're asked about something related to the framework, **ALWAYS** consult with the documentation.

## Platform-common
If `platform-common`(see `framework-platform-common` skill for details) is used, it drives the Micronaut version.
The version is specified in platform-common's codebase in `bom/build.gradle.kts`.
