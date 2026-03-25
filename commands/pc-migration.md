---
description: Upgrade platform common
agent: manager
model: github-copilot/claude-opus-4.6
---

Your task is to update platform common library to the latest possible version, while executing the required changes from [Platform common changelog](#platform-common-chnagelog)
The latest possible version is derived from the [Platform common changelog](#platform-common-chnagelog)

Version of platform common library is defined in project root, in file gradle.properties.
The property stating the version is for example: `platformCommonVersion=2.5.2`
platform common is updated with this property.

# Your tasks are:

## prompt for GitLab repository
- you prompt the user for a link to gitlab repository to execute this migration. After the user provides the link, you clone the repository to the current working directory, under a sensible name (you use the repository name from gitlab). If the repository is already cloned, you use the existing cloned directory. All subsequent work will be in this directory.

## Prepare branch
- Start by checking out the main branch. Use glab cli to find out which one it is. If you are on existing repository, make sure you pull latest changes after you checkout.
- create a branch named feature/PTS-1194_update-platform-common-<latest possible version>. If the branch is already checked out, then you will most likely be running again on already changed codebase. Your task is to proceed with the steps below, but instead of implementing the change, validate each the changes are done according to the prompt and if need be, redo it according to the prompt you have now.

## Evaluate delta
- evaluate current version and identify the delta.
- **MANDATORY** If platform common version is lower than 2.3.2, stop all work. The changelog doesn't support such migration.

## Actions for each delta step
- for each platform common version in [Platform common changelog](#platform-common-chnagelog) in semantically rising order:
- Take the exatct changelog text verbatim. This is the task definition.
- for each change required for the version, perform the following steps with the task definition:
- **MANDATORY** If there are just version bumps for several consequent steps, batch them into one @build subagent execution. I still want to have single commit for each version bump but the task can be delegated as a whole to the subagent.

### Raise platform common version
**MANDATORY** Delegate this step in its entirety to @build subagent
- raise platform-common version in gradle.properties file, according to the current change being processed

### Implement changes
**MANDATORY** Delegate this step in its entirety to @build subagent.
**MANDATORY** Summarize the change for the subagent and also give him the task definition verbatim
- implement the changes required

### Commit changes
**MANDATORY** Delegate this step in its entirety to @build subagent
- create commit in format: chore: PTS-1194 platform-common <platform-common-version> <change summary>. 
- Commits should be created for each version that is upgraded. Even without code change. The version and commit message has value on its own. 
- If there is no change required, use message from common [Platform common changelog](#platform-common-chnagelog), so it is apparent what that version brings.

## Final verification
- at the end of changes, verify if service builds and tests run.
- **MANDATORY** delegate building and running tests to @build subagent. The subagent should return only the results or problems found during its execution with sufficient details, but not the whole output.
- If there are any problems during build or tests, try to fix the issues.
- **MANDATORY** delegate all fixes to the @build subagent
- **MANDATORY** If you're unsuccessful within 2 tries: prompt the user with the problem and let him investigate. Give problem statement and suggestions or options how to fix. Ask for feedback.

## Create merge request:
- Create merge request according to the [Merge request creation rules](#merge-request-creation-rules)

## Finish
- at the end, print a summary containing:
  - current date and time
  - service name 
  - version delta that has been migrated
  - list of retried [Implement changes](#implement-changes) steps that failed in [Verify changes](#Verify changes) step. Give brief summary what was incorrect.
  - list of fixes, that were made during [Final verification](#final-verification) step. Give brief summary what was wrong and what fix was applied.
- Serialize the summary to markdown file in the current folder. The file will have the same name as the cloned repository folder name.
---zz

# Merge request creation rules

- Remember to use appropriate skills for this step. The skills might be loaded early in the context.

- Merge request title: chore: PTS-1194 Update platform common to <latest possible version>

- The merge request must have options disabled: Squash commits. Some repositories apply this as default, so you have to check created merge request and disable the squash explicitly.

---

# Platform Common Changelog

# 2.10.2

- Fix Ktlint pre-commit hook to run reliably
- Jackson library upgraded to 2.18.6 due to [security vulnerability](https://github.com/advisories/GHSA-72hv-8253-57qq).
- Back-compatibility for Arrow.kt removal period.

## notes for agent:
this version requires no action

# 2.10.1

Fix redis-lettuce implementation of `@Cacheable` to not fail when Redis is unavailable

## notes for agent:
this version requires no action

# 2.10.0

- Add `dispatcher` parameter to `ContextProvider.withJobContext` to allow overriding the Kotlin dispatcher
- Add `correlationId` parameter to `ContextProvider.withJobContext` to allow overriding the correlation ID

## notes for agent:
this version requires no action

# 2.9.1

Fix enum generation in `rabbitmq-generator`.
Previously, if an enum contained entries with an identical prefix, the generated entries would omit the prefix.
This version fixes the behavior so that entries are generated with the prefix preserved.

Definition:
```yaml
Message:
  type: string
  enum:
    - COMMON_PREFIX_A
    - COMMON_PREFIX_B
```

Before:
```kotlin
enum class EnumWithPrefixV1(
  val value: kotlin.String,
) {
    A("COMMON_PREFIX_A"),

    B("COMMON_PREFIX_B"),
}
```

Now:
```kotlin
enum class EnumWithPrefixV1(
  val value: kotlin.String,
) {
  COMMON_PREFIX_A("COMMON_PREFIX_A"),

  COMMON_PREFIX_B("COMMON_PREFIX_B"),
}
```

## notes for agent:
this version requires no action

# 2.9.0

- Add `jackson.deserialization.fail-on-null-for-primitives` configuration to `api` module. Allows configuring if Jackson should fail when trying to decode `null` as required primitive type

## notes for agent:
this version requires no action

# 2.8.5

- Fix consumers generated by rabbitmq-generator to nack messages with an invalid envelope. Before the fix, the messages remained unacked and got retried after 30 minutes.
- Fix bytecode generation of `PbkSecurityService` to be mockable by MockK

## notes for agent:
this version requires no action

# 2.8.4

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

Align parsing of user context from JWT token with wso2. Add missing `scope` to `additionalFields`

## notes for agent:
this version requires no action

# 2.8.3

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

Reverted type of `BaseConsumer.logger` to be usable without `kotlin-logging`

## notes for agent:
this version requires no action

# 2.8.2

> :warning: `BaseConsumer.logger` has incorrect type making it unusable without `kotlin-logging`. The type is reverted in 2.8.3.

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

- Reduce log verbosity in JWKS cleanup job: Changed log level from `info` to `debug` for JWKS signatures refresh and cleanup operations

## notes for agent:
this version requires no action

# 2.8.1

> :warning: `BaseConsumer.logger` has incorrect type making it unusable without `kotlin-logging`. The type is reverted in 2.8.3.

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

- Fix dependency injection for `ContextProvider`.
- Apply `security-jwt-signature` validation only for main `application.yml` configuration file.

## notes for agent:
this version requires no action

# 2.8.0

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

> :warning: `BaseConsumer.logger` has incorrect type making it unusable without `kotlin-logging`. The type is reverted in 2.8.3.

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

- Fix security configuration defect: Add JWT issuer validation derived from JWKS URLs and not from openid oauth2.clients.*openid
- remove `micronaut.security.authentication: idtoken` configuration.

## notes for agent:

### update OAuth/security configuration in application*.yml files:
- Remove `micronaut.security.authentication: idtoken` configuration (if present)

### check that the disabling of issuer validation from 2.6.4 is reverted in build.gradle.kts files

remove the disabled schema entry "security-openid-issuer" from the list. If the disableSchemas list is empty after removal, remove the disableSchemas key. If the configurationValidation key is empty (empty or only containing enabled=true, which is the default) remove the whole configurationValidation key.

```kotlin
platform {
  micronaut {
    configurationValidation {
      enabled = true
      disableSchemas = listOf("security-openid-issuer")
    }
  }
}
```

### remove redundant OpenID Issuer configuration in application*.yml files

- The file contains oauth configuration keys under `micronaut.security.oauth2.clients`. These are oauth configurations for clients. If such client has `openid` key under it, remove the `openid` subkey and all its subkeys. If the given client key remains without subkeys after removal, remove the client key as well.
- for example:
```yaml
micronaut:
  security:
    oauth2:
      clients:
        keycloak20: # This is client key, and doesn't have openid key under itself. Keep this key and its subkeys
          enabled: true
          client-id: ${KEYCLOAK20_SERVICES_CLIENT:`service-pfs-portfolio`}
          client-secret: ${KEYCLOAK20_SERVICES_CLIENT_SECRET:`0000`}
          client-credentials:
            service-id-regex: cz-partners-pfs-portfolioauthmanager-.*|cz-partners-pid-gateway-.*|cz-partners-notification-pushservice-notification-.*
          token:
            url: ${KEYCLOAK20_SERVICES_ISSUER:`http://host.docker.internal:8888/realms/services`}/protocol/openid-connect/token
            auth-method: client_secret_post
        keycloak-services: # This is client key, and has openid key under it. Remove this key and all its subkeys
          openid:
            issuer: ${KEYCLOAK20_SERVICES_ISSUER:`http://host.docker.internal:8888/realms/services`}
        keycloak20-pid: # This is client key, and has openid key under it, but contains other keys as well. Remove only the openid subkey and all its subkeys but keep the other subkeys unchanged.
          openid:
            issuer: ${KEYCLOAK20_PID_ISSUER:`http://host.docker.internal:8888/realms/pid`}
          auth:
            basic: `something`
```

# 2.7.0

> :warning: **Security Configuration Defect**: The `micronaut.security.authentication: idtoken` configuration combined with `openid` client removal from 2.6.4 does not work correctly. Upgrade to 2.8.0 or later for the fix.

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

> :warning: `BaseConsumer.logger` has incorrect type making it unusable without `kotlin-logging`. The type is reverted in 2.8.3.

> :warning: `PbkSecurityService` cannot be mocked by MockK. Fixed in 2.8.5

- Deprecation of the Arrow.kt
## notes for agent:
this version requires no action, it only adds support for not using Arrow.
Applying this change is handled by separate migration

# 2.6.7

> :warning: **Security Configuration Defect**: The `micronaut.security.authentication: idtoken` configuration combined with `openid` client removal from 2.6.4 does not work correctly. Upgrade to 2.8.0 or later for the fix.

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

- Fix deserialization of required primitive types. Now REST APIs correctly return 400 code if the property is missing in the payload.
- Upgraded testcontainers to version 2.0.2 so they can work with new Docker. You might need to upgrade library names in `build.gradle.kts`, see [release notes](https://github.com/testcontainers/testcontainers-java/releases/tag/2.0.0).

## notes for agent:

## Alter testcontainers dependencies in build.gradle.kts files:

Core module naming stays the same: `org.testcontainers:testcontainers`
All other modules are now prefixed with `testcontainers-`. For example:
- `org.testcontainers:mysql` → `org.testcontainers:testcontainers-mysql`
- `org.testcontainers:postgresql` → `org.testcontainers:testcontainers-postgresql`

Container classes relocated to org.testcontainers.<module-name> package. For example, the new MySQLContainer class is under org.testcontainers.mysql. Alter imports of such classes in code.

If the dependency declaration is having version specified (explicitly or by reference), remove it. The versions are driven from `platform-common` bom. If the version is specified by reference, and the reference is for nothing else, remove the reference as well from all relevant files.

For example:

```kotlin
    testImplementation("org.testcontainers:testcontainers:1.9.4") // will stay the same, only version will be removed: testImplementation("org.testcontainers:testcontainers")
    testImplementation("org.testcontainers:junit-jupiter") // will be updated: testImplementation("org.testcontainers:testcontainers-junit-jupiter")
    testImplementation("org.testcontainers:postgresql:1.9.4") // will be updated: testImplementation("org.testcontainers:testcontainers-postgresql")
    testImplementation("org.testcontainers:jdbc:$testContainersVersion") // will be updated and version reference will be removed: testImplementation("org.testcontainers:testcontainers-jdbc")
```

# 2.6.6

> :warning: **Security Configuration Defect**: The `micronaut.security.authentication: idtoken` configuration combined with `openid` client removal from 2.6.4 does not work correctly. Upgrade to 2.8.0 or later for the fix.

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

- Add failure reason to logs if probes goes down and change log level from `warn` to `error`
## notes for agent:
this version requires no action

# 2.6.5

> :warning: **Security Configuration Defect**: The `micronaut.security.authentication: idtoken` configuration combined with `openid` client removal from 2.6.4 does not work correctly. Upgrade to 2.8.0 or later for the fix.

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

- Fix Redis configuration validation to be validated only in main `application.yml`
- Disable validation of JWKS configuration when security is disabled on server
- Log correlation id when consumers generated by rabbitmq-generator nack message
- Add connection close detection for http clients
- Logging of the Auth exceptions
## notes for agent:
this version requires no action

# 2.6.4

> :warning: **Security Configuration Defect**: The `micronaut.security.authentication: idtoken` configuration combined with `openid` client removal from 2.6.4 does not work correctly. Upgrade to 2.8.0 or later for the fix.

> :warning: **Gradle plugin configuration validation defect**: Gradle Plugin incorrectly validates all `application-*.yml` files with `security-jwt-signature` rule. This leads to redundant configuration in these files. Upgrade to 2.8.1 or later for the fix.

* JWK Set refreshing fix.
* JWK Set availability check on startup.
* you MUST update UHC >= 3.11.1 or 4.5.2 for configuration ENVs support

## notes for agent:

### Remove erroneous class
If the codebase contains class named PbkIdTokenClaimsValidator, remove this class and its containing file.

### Alter OpenID Issuer configuration in application*.yml files

The project contains configuration files called application*.yml
your task is to understand and change each of the configuration files.

Search for configuration of 'micronaut.security.clients.*.openid.issuer'

for example:
```yaml
  security:
    enabled: true
    authentication: idtoken
    oauth2:
      clients:
        keycloak-pid:
          openid:
            issuer: ${KEYCLOAK_PID_ISSUER:`http://host.docker.internal:8888/realms/pid`}
        keycloak-onboard:
          openid:
            issuer: ${KEYCLOAK_ONBOARD_ISSUER:`http://host.docker.internal:8888/realms/onboard`}
```

For each such configuration match, I need to do the following tasks. If the task has already been performed, skip it. If the instruction would produce different edit, perform the task over the old values.

- extract the realm from the key. For example 'KEYCLOAK_PID_ISSUER' is for realm 'pid'. There are only following realms: pid, onboard, services, gepard, pfs. Each match represents one logical realm.

- add new key to configuration:

with replacing the <realm> with the actual realm from the match

```yaml
micronaut:
  security:
    token:
      jwt:
        signatures:
          jwks:
            <realm>:
              # For this ENV to work, you MUST update UHC >= 3.11.1 or 4.5.2 and enable configuration `keycloak(Pid|Onboard|Service|Gepard|Pfs)OpenIDCerts`
              url: ${KEYCLOAK_<REALM>_OPENID_CERTS:`http://host.docker.internal:8888/realms/<realm>/protocol/openid-connect/certs`}
```

The added configuration might already exist, so please alter the values so they are according to the prompt instructions. Include the comments as well.

Keep the comment `For this ENV to work...` verbatim. Do not substitute any realm into it.

Only valid ENV names: [KEYCLOAK_PID_OPENID_CERTS,KEYCLOAK_ONBOARD_OPENID_CERTS,KEYCLOAK_SERVICES_OPENID_CERTS,KEYCLOAK_PFS_OPENID_CERTS,KEYCLOAK_GEPARD_OPENID_CERTS]
Only valid realm names: [pid,onboard,services,gepard,pfs]

### Disable OpenID Issuer configuration validation in build.gradle.kts files

Only if the service uses platform gradle module (id("cz.pbktechnology.platform.common.gradle-plugin.module")):

in the build.gradle.kts file, add the following configuration:

```kotlin
platform {
    micronaut {
        configurationValidation {
            enabled = true
            disableSchemas = listOf("security-openid-issuer")
        }
    }
}
```

The keys might already exist. Add only the disabledSchemas from the above sample. Create the intermediate keys if need be.

## Disable JWKS configuration validation in build.gradle.kts files

Only if the service uses platform security module implementation("cz.pbktechnology.platform.common:security") and at the same time either:
- Doesn't declare any `micronaut.security.clients.*.openid.issuer` key in `application*.yml`
- Does explicitly configure anonymous access on all endpoints in `application*.yml`:
```yaml
micronaut:
  security:
    enabled: true
    intercept-url-map:
      - pattern: /**
        access:
          - isAnonymous()
```

in the build.gradle.kts file, add the following configuration:

```kotlin
platform {
    micronaut {
        configurationValidation {
            enabled = true
            disableSchemas = listOf("security-jwt-signature")
        }
    }
}
```

The keys might already exist. Add only the disabledSchemas from the above sample. Create the intermediate keys if need be.

# 2.6.3

Fix automatic disabling of generated consumers in tests, again :see_no_evil:...
## notes for agent:
this version requires no action

# 2.6.2

Fix automatic disabling of generated consumers in tests
## notes for agent:
this version requires no action

# 2.6.1

Fixes in `rabbitmq-generator-*`:
- Unify generation with REST codegen
- Fix serialization format of dates
- Fix validations of messages in consumers
## notes for agent:
this version requires no action

# 2.6.0

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

- Add `GeneralEntityV2` which correctly sets values of `updated_at` and `created_at` column in batch updates/inserts and partial updates(`updateByXxx`)
- Deprecated `GeneralEntity` in favor of `GeneralEntityV2`

## notes for agent:

### Replace GeneralEntity with GeneralEntityV2

- replace `GeneralEntity` with `GeneralEntityV2` in code files
- Do not forget to add/update imports to: `cz.pbktechnology.platform.common.persistence.GeneralEntityV2`

# 2.5.2

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Fix `rabbitmq-generator` on Windows
## notes for agent:
this version requires no action

# 2.5.1

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Fix `validateGatewayYaml` task on Windows
## notes for agent:
this version requires no action

# 2.5.0

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Add new configuration to `rabbitmq-generator` - `rabbitmq.enabled`
## notes for agent:
this version requires no action

# 2.4.2

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Lower level of logs in `WhenApplicationReadyInterceptor`
## notes for agent:
this version requires no action

# 2.4.1

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Remove unwanted headers(`X-User-Context`, `Traceparent`) from logs.
## notes for agent:
this version requires no action

# 2.4.0

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

- Add OpenTelemetry instrumentation for Redis cache operations in `redis-lettuce` module
- fix CodecException writing request body to logs on deserialization errors
- Add OpenTelemetry instrumentation for MinIO client operations in `minio` module
## notes for agent:
this version requires no action

# 2.3.3

> :warning: If you use `rabbitmq-generator-*` modules, upgrade to 2.6.1. This version logs message payloads in consumers.

Allow `_` in RabbitMQ topology folder names to fix issues for Windows users.
## notes for agent:
this version requires no action
