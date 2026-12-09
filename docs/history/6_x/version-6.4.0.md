---

title: "6.4.0 Release Notes"
date: 2026-12-07
image: /images/chevron-logo-red-on-white.png
description: "Rundeck | Runbook Automation Releases 6.4.0 - Bulk job moves, parallel node source loading, webhook rate limiting, and security and reliability fixes"
feed:
 enable: true
 description: "Bulk job moves, parallel node source loading, webhook rate limiting, and security and reliability fixes"

---

# 6.4.0 Release Notes

## Overview

Rundeck 6.4.0 is a maintenance release. It focuses on stability, security hardening, and quality-of-life improvements while we prepare for larger updates to come. Upgrading should be low impact for most installations; review the API change note below if you parse node source errors or use the `nextUi` URL parameter.

**Move jobs between groups in bulk.** On the Next UI grouped Jobs page, you can select up to 500 jobs and move them to another group in one step with **Move to Group**, or through the new `POST /api/61/project/{project}/jobs/group/move` endpoint. Job UUIDs, schedules, and execution history are preserved.

**Faster node loading for large projects.** A new project setting, Load Threads (`project.resources.loadThreads`), queries Node Sources in parallel. In Runbook Automation, the AWS EC2 node source can also query multiple regions in parallel. Node source errors and log messages now identify the project, source, and file involved, making failures easier to diagnose.

**Security hardening.** This release fixes a cross-project execution log disclosure through project import, re-verifies run authorization for scheduled executions, adds optional restrictions on Git SCM remotes, and validates the current password during password changes. Runbook Automation adds opt-in rate limiting for webhook triggers.

**Reliability fixes.** Error handlers can now read `${result.resultCode}` from failed workflow step plugins, log-filter data is preserved for Runner-proxied steps, PowerShell quoting is fixed for AWS SSM and Runner executions, and remote URL job options accept a wider range of JSON values.

**API version 61.** The current API version is now 61. Existing API versions remain supported.

::: tip API change
The `errors` text returned by `GET /project/{project}/sources` and `GET /project/{project}/source/{index}` now separates multiple errors with newlines instead of `; `. Clients that parse this text should split on newlines. The `nextUi` URL parameter is also now strict: only `true`, `on`, `yes`, and `1` enable Next UI.
:::

<!-- <VidStack src="youtube/REPLACE" poster="https://img.youtube.com/vi/REPLACE/maxresdefault.jpg"/> -->

## Runbook Automation Updates

##### ::circle-dot:: Add node step version of Azure Managed Disk Capture Snapshot
  
Added a node step version of the &quot;Azure / VM / Managed Disk Capture Snapshot&quot; step, so snapshots can be captured per node.

##### ::circle-dot:: Keep exit code for workflow step plugins on remote runner
  
Error handlers on failed workflow step plugins (local or remote runner) can now read `${result.resultCode}`.

##### ::circle-dot:: Stop health check cache refresh when project is deleted
  
Node health check no longer keeps its cache refresh running for a project after that project is deleted.

##### ::circle-dot:: Bypass the replica query cache
  
Cluster members no longer fail job start or runner health checks when another member has deleted a runner replica.

##### ::circle-dot:: Validate and soft-fail ROI Metrics data
  
Fixed an issue where invalid ROI Metrics configuration could cause a problem updating jobs. Rundeck now checks ROI Metrics data before saving it, so a bad configuration is skipped instead of causing errors. Jobs that finish successfully will no longer be marked as failed because of an ROI Metrics saving problem.

##### ::circle-dot:: Expose Query Node Instances in Parallel option in AWS EC2 node source
  
The AWS / EC2 / Resource Model node source now shows the &quot;Query Node Instances in Parallel&quot; option in the node source editor. When enabled with a multi-region endpoint (`ALL_REGIONS` or a comma-separated list of regions), regions are queried in parallel.

##### ::circle-dot:: Resolve a job reference error handler&#39;s own runner
  
Fixed: in Manual Runner dispatch mode, an Error Handler that is a Job Reference now runs on its own configured Runner when the failed step is also a Job Reference, instead of on the failed step&#39;s Runner.

##### ::circle-dot:: Validate current password during password change
  
Security hardening for the existing local password-change flow.

Changing a local account password from the Profile page now requires the current password, so a signed-in browser session alone can no longer be used to change it.

Users who sign in with a local Rundeck account must now enter their current password to change it from their Profile page. Previously, anyone with access to a signed-in browser session could set a new password without knowing the old one.

- The Change Password form now has a Current Password field. The new password must still match its confirmation and meet the configured complexity rules.
- Repeated wrong current-password attempts are temporarily blocked, using the same login rate-limit settings.

Who is affected: only users with local (database) accounts. Users who sign in with SSO don&#39;t have this option.

##### ::circle-dot:: Rate-limit webhook triggers by path token
  
Adds an opt-in request limit for every `POST /api/&lt;version&gt;/webhook/&lt;token&gt;`. All webhook tokens share one ceiling. The limit stays off until `rundeck.apiRateLimiting.webhook.rate` is a positive integer and `WebhookTokenApiRateLimiter` is listed in `rundeck.apiRateLimiting.include`.

##### ::circle-dot:: Support PowerShell quoting in AWS SSM
  
Fixed PowerShell command quoting for Windows AWS SSM executions and Runner-backed PowerShell node executors when used with the generic core shell contract.

##### ::circle-dot:: Preserve log-filter data from proxied workflow steps
  
Runner-proxied workflow steps now preserve Key/Value log-filter data for use by subsequent workflow steps.

##### ::circle-dot:: Add Bulk move jobs to a group from the job list
  
Reorganizing jobs no longer requires editing each job individually or exporting and re-importing definitions. On the NextUI grouped Jobs page, you can now quickly select up to 500 jobs and move them between groups in one step via **Move to Group…** (or via `POST /api/61/project/{project}/jobs/group/move`), while keeping job UUIDs, schedules, and execution history intact. Existing jobs with the same name in the target group coexist by default, with the option to override and replace them when needed.


## Rundeck Open Source Product Updates

#####  ::circle-dot:: [Add rundeck.metrics.execution.job.dimension.enabled to Docker remco config template](https://github.com/rundeck/rundeck/pull/10663)
  
Added `RUNDECK_METRICS_EXECUTION_JOB_DIMENSION_ENABLED` to the official Docker image Remco Mapping.

#####  ::circle-dot:: [Return 404 for direct /error requests](https://github.com/rundeck/rundeck/pull/10689)
  
Direct requests to `/error` now return 404 instead of a 500 with a logged stack trace.

#####  ::circle-dot:: [Keep failureData when a workflow step plugin fails](https://github.com/rundeck/rundeck/pull/10691)
  
Fixed: when a workflow step plugin (for example a script-based workflow step such as a local script step) failed with a non-zero exit code, its error handler could not read the exit code: `${result.resultCode}` was empty. A handler that exported it, such as a Global Variable step, failed with `Empty value`, so the exit code could not be passed to later steps or back to a parent job through a job reference.

Error handlers on failed workflow step plugins now get the step&#39;s exit code in `${result.resultCode}`, the same as Command and Script node steps. This works on the local runner and on remote runners.

Note: with &quot;If a step fails: Run remaining steps&quot; (keepgoing) enabled, a successful error handler marks the failed step as successful. This is existing behavior. Before this fix, such handlers often failed because of the empty value, so the step stayed failed.

#####  ::circle-dot:: [Render HTML tables in job descriptions as Markdown](https://github.com/rundeck/rundeck/pull/10672)
  
Job descriptions can use hand-written HTML tables again; they render as formatted tables instead of literal escaped text.

#####  ::circle-dot:: [Restrict Git SCM remotes and hide transport errors](https://github.com/rundeck/rundeck/pull/10688)
  
Git SCM import and export can optionally restrict remote URL schemes and reject hosts that resolve to non-public addresses. Both controls are off by default, so existing Git remotes keep working. Git transport errors shown in the UI and API are now a generic message.

#####  ::circle-dot:: [Identify node sources in ProjectNodeSupport log messages](https://github.com/rundeck/rundeck/pull/10765)
  
Node source log messages now identify the project, source index and type, and can log when each node source starts and finishes loading, with node count and duration, when the `com.dtolabs.rundeck.core.common.ProjectNodeSupport` logger is set to `debug` in `log4j2.properties` (see [Troubleshooting Node Source loading](../../manual/projects/resource-model-sources/index.md#troubleshooting-node-source-loading)). When a cached node source fails, the log says cached nodes are being used. On the node sources page, each error of a node source (for example each failed EC2 region) is shown on its own line.

**API change:** the `errors` text in `GET /project/{project}/sources` and `GET /project/{project}/source/{index}` now separates multiple errors with newlines instead of `; `. Clients that parse this text should split on newlines.

#####  ::circle-dot:: [Allow webhook posts when rundeck.security.requiredRole is set](https://github.com/rundeck/rundeck/pull/10714)
  
Webhooks now work when `rundeck.security.requiredRole` is configured. Webhook posts are no longer rejected with a 403 login page, and they are still authorized by the webhook&#39;s ACL.

#####  ::circle-dot:: [Accept numeric, boolean and plain map entries in remote option values](https://github.com/rundeck/rundeck/pull/10711)
  
Remote URL job options now accept numeric and boolean values, and name/value objects, including those selected by a JSON Path filter (for example `$.results.*.id`). Previously these failed with &quot;expected string or map like {name:&quot;..&quot;,value:&quot;..&quot;}&quot;. A name/value item whose value is `0` or an empty string is no longer rejected. In a list that mixes plain strings and name/value objects, the objects are no longer dropped.

#####  ::circle-dot:: [Enforce job-run authorization for Quartz-triggered scheduled executions](https://github.com/rundeck/rundeck/pull/10430)
  
Fixed an issue where a scheduled job&#39;s Quartz trigger could create an execution without re-verifying that the job&#39;s owner still holds run authorization for the project.

#####  ::circle-dot:: [Fix cross-project execution log disclosure via project import](https://github.com/rundeck/rundeck/pull/10628)
  
Fixed a security issue where project import could be used to bypass per-project ACLs and read another project&#39;s execution logs, by trusting an archive-supplied log file path that wasn&#39;t verified against the import archive&#39;s actual contents.

#####  ::circle-dot:: [Sanitize STATIC_TEXT plugin config values in Job Definition view](https://github.com/rundeck/rundeck/pull/10680)
  
Fixed an issue where some jobs&#39; Job Definition page showed raw, unformatted HTML text instead
of the Workflow Strategy&#39;s help content (e.g. the Node First execution-order explanation). Affected jobs now display correctly.

#####  ::circle-dot:: [Fix duplicated jobs page header when Next UI is enabled globally](https://github.com/rundeck/rundeck/pull/10742)
  
Fixed the Jobs page showing a duplicated &quot;All Jobs&quot; header when Next UI mode is enabled by default.

The `nextUi` URL parameter is now read strictly: only `true`, `on`, `yes` and `1` turn on Next UI. Any other value, including `?nextUi=false` and `?nextUi=TRUE`, now opens the current UI. Bookmarked URLs that relied on another value to open Next UI will open the current UI; change them to `?nextUi=true`.

#####  ::circle-dot:: [Load node sources in parallel](https://github.com/rundeck/rundeck/pull/10686)
  
A new project setting, Load Threads (`project.resources.loadThreads`), queries Node Sources in parallel to reduce node load time for projects with many Node Sources. The default of 1 keeps the current behavior of querying one at a time. At most 20 Node Sources are queried in parallel at once in each project.

Node Source error keys (`N.source`) now always match the source&#39;s configured index. Previously, the numbers shifted after a source that failed to initialize.

#####  ::circle-dot:: [Render line breaks in Node Source error messages](https://github.com/rundeck/rundeck/pull/10725)
  
Node Source error messages on the Edit Nodes page now display line breaks.

#####  ::circle-dot:: [Fix: Stop follow from pinning the log after it is turned off](https://github.com/rundeck/rundeck/pull/10738)
  
Log Output no longer jumps back to the bottom after Follow is turned off on a large, still-loading execution log.

#####  ::circle-dot:: [Improve Custom Fields editor usability](https://github.com/rundeck/rundeck/pull/10665)
  
Custom Fields editor: added help text in the Add Field dialog, and fields with a blank label now show their key.

#####  ::circle-dot:: [Drop HTML comments in Markdown render instead of escaping them](https://github.com/rundeck/rundeck/pull/10762)
  
Fixed a regression where HTML comment directives (`fgcolor`/`bgcolor`/`style`) in project MOTD/README text rendered as visible text instead of being applied invisibly.

#####  ::circle-dot:: [Fix execution metrics 500 when all executions are running](https://github.com/rundeck/rundeck/pull/10708)
  
Fixed the execution metrics API returning a 500 error when all matched executions are still running.

#####  ::circle-dot:: [Preserve unresolved file refs in PowerShell](https://github.com/rundeck/rundeck/pull/10743)
  
Fixed a regression where optional File-option references and values containing PowerShell metacharacters could be expanded or altered before reaching remote PowerShell scripts. PowerShell-aware node executors can now declare their remote shell through a generic capability so arguments are preserved literally; CMD and Unix quoting remain unchanged.

#####  ::circle-dot:: [Linux and Cygwin line endings](https://github.com/rundeck/rundeck/pull/10777)
  
Script steps for Linux and Cygwin nodes now use Unix line endings, including when the runner is Windows.

#####  ::circle-dot:: [fix for thread.stop on java 20 plus](https://github.com/rundeck/rundeck/pull/10781)
  
Change to keep the same behavior after migrating to Java 20+.

#####  ::circle-dot:: [Fix fr_FR translation gaps in server messages and Vue UI](https://github.com/rundeck/rundeck/pull/10780)
  
Improved French (France) translation coverage of the Rundeck UI: about 540 previously untranslated strings are now translated.

#####  ::circle-dot:: [Bump API version to 61](https://github.com/rundeck/rundeck/pull/10782)
  
Rundeck API current version is now 61. Existing API versions remain supported; clients should use `/api/61/...` for the latest versioned endpoints.

#####  ::circle-dot:: [Preserve log-filter data from proxied workflow steps](https://github.com/rundeck/rundeck/pull/10771)
  
Runner-proxied workflow steps now preserve workflow data captured by log filters for use by subsequent steps.

#####  ::circle-dot:: [Include file, node source and project name in node source error logs](https://github.com/rundeck/rundeck/pull/10784)
  
Node source load errors in the Rundeck log now identify the node source, the project and, for file sources, the file path.

#####  ::circle-dot:: [Register the webhook template cache feature](https://github.com/rundeck/rundeck/pull/10805)
  
The webhook template cache can be turned off with `rundeck.feature.webhookTemplateCache.enabled=false`. It stays on when the property is unset.


[Here is a link to the full list of public PRs](https://github.com/rundeck/rundeck/pulls?q=is%3Apr+milestone%3A6.4.0+is%3Aclosed)





## Links

- Download the Releases: [Open Source](https://www.rundeck.com/community-downloads/6.4.0) | [Self-Hosted](https://www.rundeck.com/enterprise-downloads/6.4.0)
- [Sign up for Release Notes](https://www.rundeck.com/release-notes-signup)
- [Upgrade instructions](/upgrading/index.md)
- [Catch us on LinkedIn for the Live Stream Release Videos](https://www.linkedin.com/company/pagerduty/events)

## Version Info

Name: <span style="color: deeppink"><span class="glyphicon glyphicon-piggy-bank"></span> "Columba deeppink piggy-bank"</span>

Release Date: December 7th, 2026


## Community Contributors

Submit your own Pull Requests to get recognition here!

*  ([nija1996](https://github.com/nija1996))
* David Darby ([ddarby-hike](https://github.com/ddarby-hike))
*  ([skywalkw3r](https://github.com/skywalkw3r))


## Staff Contributors

* Greg Schueler ([gschueler](https://github.com/gschueler))
* Carlos Eduardo ([carlosrfranco](https://github.com/carlosrfranco))
* Daniel Alvarez ([elquimeras](https://github.com/elquimeras))
* Forrest Evans ([fdevans](https://github.com/fdevans))
* Jaime Tobar ([jtobard](https://github.com/jtobard))
* Jauregui Hernández([jauregui82](https://github.com/jauregui82))
* Jesus Osuna ([Jesus-Osuna-M](https://github.com/Jesus-Osuna-M))
* Luis Toledo ([ltamaster](https://github.com/ltamaster))
* Luis Alamo ([luismalamoc](https://github.com/luismalamoc))
* Nicolás Jesús Cofré Ortiz ([ncofreortiz-hub](https://github.com/ncofreortiz-hub))
* Rodrigo Navarro ([ronaveva](https://github.com/ronaveva))
* Sarah Martinelli Benedetti ([smartinellibenedetti](https://github.com/smartinellibenedetti))