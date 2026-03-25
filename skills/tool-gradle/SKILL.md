---
name: tool-gradle
description: |
  Guidelines and tips for using Gradle.
  Use when:
    - Interacting with gradle (`gradle` or `./gradlew` commands)
    - Updating gradle file (`build.gradle.kts`, `settings.gradle.kts`, `gradle.properties`)
    - User asks something about gradle
---

# Adding new dependencies

When adding new dependencies that need to have versions specified, check the available version by fetching `https://repo1.maven.org/maven2/<group-with-slashes>/<artifact>/maven-metadata.xml`.
Try to use the latest versions.

# Verification

To verify that the project works run `./gradlew build`. 
It will verify there are no compilation errors and that the tests pass.

Alternatively you can run these checks separately:
- verify compilation: `./gradlew assemble`
- run tests: `./gradlew test`

In some cases you might need to clear cache and generated files.
To do so run `./gradlew clean`.

# Build timeouts

Full `./gradlew build` can take over 10 minutes on larger projects, which may exceed tool timeout limits.

When working with large projects, prefer splitting the build:
1. Verify compilation first: `./gradlew assemble` (~3-5 min)
2. Run targeted tests separately: `./gradlew :service:test --tests '<FullyQualifiedClassName>'` (~5-7 min)

This avoids timeout issues and gives faster feedback on compilation errors before running tests.

Only run full `./gradlew build` on small projects where it completes in under 5 minutes.
