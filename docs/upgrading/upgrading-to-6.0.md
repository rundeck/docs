# Rundeck 6.0.x Upgrade Notes

These notes cover steps and considerations when upgrading from Rundeck or Runbook Automation **5.x** to **6.0.x** (Grails 7 / Java 17 baseline). Read this page together with the [general upgrade guide](/upgrading/upgrading.md). If you are more than one major version behind, follow **all** intervening upgrade guides first (for example, anything that applies from the [5.0 upgrade notes](/upgrading/upgrading-to-5.0.md) if you have not already done that work).

## Java 17 required

**Rundeck 6.0.0** requires **Java 17** as the minimum supported runtime and includes support for **Java 25**. See [Java (system requirements)](/administration/install/system-requirements.md#java) for details, supported distributions, and verification.

The **5.x** series supports Java 11 and Java 17. If the instance still runs on Java 11, either move to Java 17 **before** upgrading to 6.0 (while still on 5.x), or plan Java 17 installation as part of the same maintenance window as the 6.0 upgrade. Do not start Rundeck 6.0 on Java 11.

### Enterprise Runners

Runners must meet the same **Java 17** requirement as the server. Plan to upgrade [Enterprise Runners](/administration/runner/runner-management/upgrading-runners.md) to a **release that matches your Rundeck 6.0** deployment per your download or image policy, and confirm each Runner JVM is on Java 17.

If you skip or defer Runner upgrades, remote execution features that depend on a compatible Runner may not work correctly until Runners are aligned with the server version.


## JVM heap and memory

The 6.0 line ships on an updated application stack (for example **Grails 7** and **Spring Boot 3**), which can **increase baseline JVM memory** use compared to 5.x. Default memory settings in packages or images may have been raised accordingly.

If you already tune the process yourself—for example **`RDECK_JVM_SETTINGS`** / **`RDECK_JVM`**, **`JAVA_OPTS`**, **Windows service** limits, or **container memory**—plan to **validate heap and RSS after upgrade**. If you see slow performance, frequent GC, or **OutOfMemoryError**, increase limits using [Tuning Rundeck](/administration/maintenance/tuning-rundeck.md) and [JVM / startup configuration](/administration/configuration/system-properties.md) as a starting point.

## py-winrm plugin (Python 3.8+) {#py-winrm-plugin-python-38}

The bundled **[py-winrm-plugin](https://github.com/rundeck-plugins/py-winrm-plugin)** no longer supports **Python 2**. Updated releases track **[pywinrm](https://github.com/diyan/pywinrm/)**, which requires **Python 3.8 or newer**.

Before upgrading to **Rundeck 6.0**, ensure every host that runs PyWinRM code is using **Python 3.8+** on the OS path the plugin uses (typically the **Rundeck / Runbook Automation server**; if you use **Enterprise Runners** to execute WinRM against nodes, install **Python 3.8+** on those Runner hosts as well). Reinstall **`pywinrm`** (and optional extras such as Kerberos/CREDSSP helpers) with a **Python 3** `pip` if needed.

On distributions that mark the system Python as externally managed (for example Ubuntu 24.04+), install `pywinrm` with the OS package manager or set **Python Interpreter** to a virtualenv that has the packages installed. The field accepts a command name or a full path, and can be overridden per node with `winrm-interpreter`.

Configuration and prerequisites are summarized in [Connect to Windows Nodes with PyWinRM](/learning/howto/configuring-windows-nodes.md).

## MySQL 8.4 and database migrations

**MySQL 8.4** is supported as of **Rundeck 6.0.0**, with schema and migration changes included in the product. See [Using MySQL](/administration/configuration/database/mysql.md) (including the **MySQL 8.4** section) and [supported databases](/administration/install/system-requirements.md#database).

As with any upgrade, use a **supported production database**, take a **backup** before upgrading, and allow the application to run migrations on startup in a controlled window.

### MySQL schedule name length

On MySQL and MariaDB, the `schedule_def.name` column maximum length has been reduced from 768 to 513 characters to accommodate utf8mb4 character sets and a 3072-byte unique index on `(project,name)`. Schedule names longer than 513 characters will be truncated during migration. This typically affects environments moving to MySQL 8.x with utf8mb4. Review scheduled job names if you have particularly long identifiers in your database.

## Monitoring and metrics (legacy HTTP off by default)

Rundeck **6.0** changes the default for **legacy** metrics HTTP endpoints (`/metrics/*`, Dropwizard-style JSON). Those endpoints are **disabled by default** (`rundeck.metrics.legacy.enabled=false`). **Modern** Spring Boot Actuator endpoints under **`/monitoring/*`** (for example Prometheus scrape and JSON metric discovery) remain **enabled by default**.

API routes that **forward to legacy metrics** (for example **`/api/25/metrics/metrics`**) follow the same rule: if legacy HTTP is off, those calls will not serve data until you migrate or opt in.

**Action items:**

1. **Prefer migration:** Point scrapers, health checks, and integrations at **`/monitoring/*`** instead of **`/metrics/*`**. See [Legacy endpoints](/administration/monitoring/configuration.md#legacy-endpoints) for a mapping of old URLs to new ones and [Using monitoring data](/administration/monitoring/monitoring.md) for usage examples.
2. **Temporary bridge:** If you must keep legacy URLs during transition, set **`rundeck.metrics.legacy.enabled=true`** (see [Monitoring configuration](/administration/monitoring/configuration.md#legacy-endpoints)).

Legacy **`/metrics/*`** HTTP is scheduled for **removal in Rundeck 7.0**; plan to rely on **`/monitoring/*`** before then. For a full picture of application vs. infrastructure metrics (including JMX), see the [monitoring overview](/administration/monitoring/index.md).

## Ant-based local executor removed {#ant-based-local-executor-removed}

The legacy Ant-based local executor has been removed in Rundeck 6.0. Local execution now uses Java `ProcessBuilder` exclusively.

In 5.x the Ant executor was the default and was registered as `local`. The ProcessBuilder executor was `newlocal`, and it was used only when `rundeck.feature.newLocalNodeExecutor.enabled` was set. That flag is removed in 6.0 and is ignored if it is still present. Leaving it in the configuration does not cause an error.

In 6.0, `local` is the ProcessBuilder executor. `newlocal` remains an alias. Either value still works.

**Action required only if the local executor is set to a provider name that does not exist.** That setting can be the node attribute `local-node-executor`, or `service.NodeExecutor.default.local.provider` in `project.properties` or `framework.properties`. The node then fails with "provider not found". Remove the setting, or set it to `local`. If you never set a provider name, no action is required for the executor itself.

### Local script stderr is logged at ERROR {#local-script-stderr-logged-at-error}

The Ant executor logged a local script's stderr at the same level as stdout (NORMAL). The ProcessBuilder executor logs that stderr at ERROR.

Log filters that read only NORMAL lines no longer see data written to stderr. [Key Value Data](/manual/log-filters/key-value-data.md) is the common case: a line such as `RUNDECK:DATA:mykey=myvalue` on stderr is stored in the execution log and is not captured, so `${data.mykey}` stays empty. Stdout is unchanged. The same limit applies to other NORMAL-only filters, such as Highlight and the formatted-data renderer.

This applies to script steps that run on the server node (no node filter, or a step that targets `localhost`). Python `logging` writes to stderr by default, so those lines are affected. A non-zero exit code still fails the step. Remote execution, such as SSH, is not part of this change.

**To capture the line,** enable **Include ERROR level** on the [Key Value Data](/manual/log-filters/key-value-data.md) filter for that step. It is off by default. A matching ERROR line stays ERROR in the log and is stored in the data context. Jobs that leave it off are unchanged. Highlight and the formatted-data renderer do not have this option.

On a 6.x release that does not include that checkbox yet, print the data line to stdout instead.

## Activity RSS feed (deprecated; off by default) {#activity-rss-feed-server-feature-removed}

**Rundeck 6.0** **deprecates** the server **Activity RSS** feature (XML URLs for execution history matching Activity filters, including modes that allowed **unauthenticated** access). It is **disabled by default** for security and maintainability reasons. The feed is scheduled for **full removal in a later release** (plan migrations in the 6.x timeframe; see [RUN-2665](https://pagerduty.atlassian.net/browse/RUN-2665)).

**Recommended:** Move integrations to the **REST API** ([API documentation](/api/index.md)) with proper **authentication** and ACLs, or use [notifications](/manual/jobs/job-notifications.md) and [webhooks](/manual/notifications/webhooks.md) for execution-driven automation.

**If RSS is business-critical temporarily:** Set **`rundeck.feature.legacyRSS.enabled=true`** in `rundeck-config.properties` (or your deployment’s equivalent app configuration). On startup, Rundeck logs a **warning** that the feature is deprecated and unsafe for unauthenticated exposure. Plan to migrate before it is removed.

**Configuration migration:** The older property **`rss.enabled`** is **no longer sufficient**. If you still have **`rss.enabled=true`** but do **not** set **`rundeck.feature.legacyRSS.enabled=true`**, RSS stays **off** and the server logs an **error** with the property you must set to opt in deliberately. See [Configuration file reference](/administration/configuration/config-file-reference.md#activity-rss-feed-deprecated).

**Not affected:** The commercial **[RSS Feed Plugin](/manual/jobs/job-plugins/workflow-steps/rss-feed-plugin.md)** workflow step (read **external** RSS feeds inside jobs) is unrelated and unchanged.

## Feature flags (defaults, removals, and cleanup) {#feature-flags-defaults-removals-and-cleanup}

Rundeck **6.0** includes a broad pass on **`rundeck.feature.*`** settings: many flags now default to **`true`**, several behaviors are **always on** (the flag no longer exists in the product), and a few **obsolete** flags were **deleted**. If you maintain a long **`rundeck-config.properties`** or **System Configuration** dump from earlier releases, treat an upgrade to 6.0 as a good time to **reconcile feature flags**—remove entries that only restate new defaults, and retest after any change.

This section highlights the changes that most often affect integrations and operations. It is **not** an exhaustive list of every flag in the product.

### REST API: XML removed (JSON only) {#rest-api-xml-removed-json-only}

The **`rundeck.feature.legacyXml.enabled`** property is **removed** in **6.0**. The **REST API no longer supports XML** requests or responses. Clients must use **JSON** (`Accept: application/json`, `Content-Type: application/json` where applicable). See [XML support](/api/index.md#xml-support) in the API guide.

**Terraform users:** If you use the [Rundeck Terraform Provider](https://registry.terraform.io/providers/rundeck/rundeck/latest), upgrade to **version 1.0 or later** before upgrading Rundeck to 6.0. Earlier provider versions rely on XML API responses and will not work with Rundeck 6.0.

**Document formats** (for example job definitions or resource documents that use XML as a **file** format) are separate from the HTTP API content negotiation above; follow the format-specific documentation for those workflows.

### Enterprise Runner: distributed automation and replicas on by default

For **Runbook Automation Self-Hosted 6.0+**, these flags default to **`true`**:

- **`rundeck.feature.distributedAutomation.enabled`** — runner tags, project runner management, and related **distributed automation** UI/API behavior.
- **`rundeck.feature.runnerReplicas.enabled`** — **Runner replicas** (multiple replica processes per Runner).

You typically **do not** need to set them unless you are **disabling** a capability or following a special migration path. On **5.x**, replicas in particular were often **off until configured**; documentation for those versions may still say to set the property explicitly.

Runner overview: [Enterprise Runner](/administration/runner/index.md#enabling-the-latest-runner-features).

### Other notable flag outcomes (summary)

Internal review also **raised defaults** or **made behaviors permanent** for features such as execution and job lifecycle plugins, notifications editor (Vue), workflow execution summary UI, workflow dynamic step summary, and several storage/plugin behaviors—so explicit **`false`** overrides from older environments may now be **overriding the 6.0 default on**. After upgrade, confirm whether those overrides are still intentional.

## JAAS authentication configuration (Jetty 12) {#jaas-authentication-jetty-12}

Rundeck 6.0 upgrades to **Jetty 12**, which removes Jetty's built-in JAAS SPI classes (`org.eclipse.jetty.jaas.spi.*`). Rundeck's own `PropertyFileLoginModule` and PAM login modules now live under **`org.rundeck.jaas.*`** instead of the old Jetty classes.

The LDAP login modules (`JettyCachingLdapLoginModule` and `JettyCombinedLdapLoginModule`) are Rundeck-authored and were never part of Jetty's JAAS SPI, so they are **not affected** by this change — they remain in the `com.dtolabs.rundeck.jetty.jaas` package. Do not rename these classes in your JAAS config.

**Action required for JAAS users:**

1. **Update `jaas-loginmodule.conf`** to reference `org.rundeck.jaas.PropertyFileLoginModule` instead of the old Jetty class names (leave any LDAP module entries referencing `com.dtolabs.rundeck.jetty.jaas.*` unchanged)
2. **Jetty OBF passwords are no longer supported** - if you use obfuscated passwords, migrate to MD5, CRYPT, or BCRYPT password hashing
3. **Docker and Kubernetes deployments** that mount custom JAAS configurations must update their config files before upgrading to 6.0
4. **`log4j2.properties` JAAS logger categories are unchanged** - the shipped config defines two separate logger categories: `logger.rundeck_jaas.name = com.dtolabs.rundeck.jetty.jaas` (LDAP modules) and `logger.jaas.name = org.rundeck.jaas` (`PropertyFileLoginModule` and PAM modules). Keep both as-is; there is no need to rename the `com.dtolabs.rundeck.jetty.jaas` logger category.

See the [Authentication documentation](/administration/security/authentication.md) for current JAAS configuration examples and supported password formats.

## Storage encryption: AES-256-GCM replaces Jasypt {#storage-encryption-aes-256-gcm}

Rundeck **6.0** replaces the legacy **Jasypt**-based storage encryption plugin with a new **AES-256-GCM** authenticated encryption plugin (`aes-gcm-encryption`), resolving the BouncyCastle CVE-2026-5588 dependency issue and providing stronger encryption for Key Storage and Project Configuration data.

### What happens on upgrade

- The default converter type in `rundeck-config.properties` changes from `jasypt-encryption` to `aes-gcm-encryption`.
- **Existing Jasypt-encrypted data continues to work** — the new plugin can read and decrypt legacy Jasypt payloads with no manual intervention.
- **Lazy migration**: re-encryption to AES-256-GCM only happens when a storage item is **actively modified** — for example, editing a project's settings, updating a key or password in Key Storage, or rotating a credential. Simply reading or using existing data does **not** trigger re-encryption. Items that are never modified remain Jasypt-encrypted and readable indefinitely.
- The legacy provider name `jasypt-encryption` is supported as an alias, so existing `rundeck-config.properties` entries that reference `type=jasypt-encryption` continue to work without changes.
- The legacy `encryptorType`, `algorithm`, `provider`, and `keyObtentionIterations` configuration properties are supported by the new plugin to ensure it can correctly decrypt data encrypted with custom Jasypt settings.

No configuration changes are **required** for a standard upgrade. The same encryption password is used for both legacy decryption and new AES-GCM encryption.

For full plugin configuration details, see the [AES-GCM Encryption Plugin](/administration/configuration/plugins/bundled-plugins.md#aes-gcm-encryption-plugin) reference.

### Downgrading from 6.0 to 5.x {#encryption-downgrade}

:::danger
Downgrading from Rundeck 6.0 to 5.x is **not recommended**. Any storage items that were **re-encrypted as AES-256-GCM** during the 6.0 run will **not** be readable by the 5.x Jasypt plugin. Rundeck 5.x will start and projects will appear, but encrypted data that was re-encrypted on 6.0 — such as project configuration properties, keys, and passwords — will fail to decrypt and will not be available.
:::

Because re-encryption is lazy (only on modification), the risk level depends on how much activity occurred on 6.0:

- **No projects or keys were modified** → downgrade is safe; all data remains Jasypt-encrypted.
- **Keys/passwords were modified but no project settings** → Rundeck 5.x starts normally and projects load, but affected keys and passwords are not usable until re-uploaded.
- **Project settings were modified** → Rundeck 5.x starts and the project is visible, but the encrypted project configuration properties cannot be decrypted. The project will not function correctly until the data is restored or re-created.

**Before upgrading**, take a **full database backup** so you can restore to the pre-upgrade state if a downgrade is needed.

**If a downgrade becomes necessary** after running on 6.0:

1. **Restore from the pre-upgrade database backup** — this is the safest path. All storage items return to their Jasypt-encrypted state and 5.x can read them without issues.

2. **Re-create affected data** — if restoring from backup is not an option, re-upload affected keys and passwords through the Rundeck 5.x Key Storage UI or API, and re-save affected project settings, so they are re-encrypted with the Jasypt plugin.

**Recommendation:** Before upgrading to 6.0 in production, test the upgrade in a staging environment and confirm that a rollback to the database backup works correctly.

:::tip Diagnostic query
To assess the scope of affected records, the following query identifies storage entries that were re-encrypted to AES-256-GCM. The `storage` table holds both Key Storage and Project Configuration data. Works on **MySQL**:

```sql
SELECT id, dir, name
FROM storage
WHERE JSON_UNQUOTE(JSON_EXTRACT(json_data, '$."aes-gcm-encryption:encrypted"')) = 'true'
  AND (JSON_UNQUOTE(JSON_EXTRACT(json_data, '$."jasypt-encryption:encrypted"')) IS NULL
       OR JSON_UNQUOTE(JSON_EXTRACT(json_data, '$."jasypt-encryption:encrypted"')) = 'false');
```

Records under `keys/` are Key Storage entries; records under `projects/` are Project Configuration entries.
:::
