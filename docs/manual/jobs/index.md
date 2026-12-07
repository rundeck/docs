# Jobs

This chapter covers how to run and create _Jobs_.

Why create a Job?

- One might find certain command executions are done repeatedly, and
  perhaps, represent what has become a routine procedure.
- Another user in your group needs a simple self-service interface to
  run a procedure across a set of nodes.
- Routine processes need to be encapsulated and become the basis for
  other routine procedures.

## Overview

Jobs provide a means to encapsulate a process.
A _Job_ is a configuration representing input options,
the steps in the process, a filter expression that matches the nodes where
those steps will execute, and execution
control parameters that specify if steps are run in parallel
and what to do if an error occurs in one of the steps.

Job access is governed by an access control
policy you define declaring how users are given privileges to
read, create, edit, run and kill Jobs.

Rundeck lets you organize and execute Jobs and observe the progress as
the Job is running. You can view a list of the currently running Jobs
or drill down to see the output of individual executing steps.
Job executions can also be aborted if they need to be stopped.

Each Job execution is stored and contains information about the nodes
where steps executed, success and duration of each step. The job
execution output can be downloaded, forwarded to an
external log store or sent as part of a
notification via email, IRC, ticketing system, or other destinations.

The next sections describe how to navigate and run existing Jobs. In
later sections, the topic of Job creation will be covered where
you will learn about steps and job options

If you want to skip ahead, you can go straight to
[Creating Jobs](/manual/jobs/creating-jobs.md).

## Job groups

As many jobs will accumulate over time, it is useful to organize Jobs
into groups. A group is a logical set of jobs, and one job group can
exist inside another. Rundeck displays job lists as a set of folders
corresponding to the group structure your jobs define.

To create a new job group, create a new job and type in the name of the group the job should be stored in. After creating the job, the group will be created and can be selected in UI for future job creation.

Beyond organizing jobs, groups assist in defining access control
policy, covered in the
[Administrator guide - Access Control Policy](/administration/security/authorization.md).

### Moving Jobs to a Group (Commercial)

:::enterprise
:::

:::tip Availability
Available in Runbook Automation SaaS, and in self-hosted Runbook Automation starting in version 6.4.0.
:::

From the Jobs list, you can move up to 500 selected jobs at once into an existing group, a new group, or the top level without editing each job or exporting and re-importing definitions. You can also automate bulk moves with the [Bulk Move Jobs to a Group API](/api/index.md#bulk-move-jobs-to-a-group-commercial).

:::note UI Requirement
The **Move to Group…** bulk action requires [NextUI](/manual/nextui.md) enabled on the grouped **Jobs** page. It is not shown in the legacy Jobs view or when a project uses the Paged Job List view.
:::

To move jobs from the Jobs list:

1. Open the project's **Jobs** page with [NextUI](/manual/nextui.md) enabled.
2. Click **Job Actions** and select **Bulk Edit**.
3. Select the jobs to move (up to 500 jobs per operation).
4. Click **Perform Action** and select **Move to Group…**.
5. In **Target group**, enter the destination group path using `/` to separate subgroups (for example, `ops/maintenance`), or leave the field empty to move the selected jobs to the top level. If the target group does not exist, it is created automatically.
6. Optionally select **Overwrite existing jobs** to replace same-name jobs in the target group.
7. Click **Move**.

When the move completes, the job tree refreshes automatically, removing any source groups that no longer contain jobs, and toast notifications report the result and any warnings. If only part of the selection can be moved, valid jobs are moved and a warning notification lists the jobs that were not moved along with the failure reason.

#### Behavior and Side Effects

- **Preserved data**: Each moved job keeps its UUID, full job definition, options, schedule, `createdBy` and `created` audit fields, and execution history. Jobs already in the target group are skipped.
- **Updated metadata and schedule owner**: Moving a job updates `lastModifiedBy` and `lastModified` and re-saves the job as the user performing the move. For scheduled jobs, subsequent scheduled triggers run under that user's identity and roles (see [Who a scheduled job runs as](/manual/jobs/creating-jobs.md#who-a-scheduled-job-runs-as)).
- **SCM integration**: Moving jobs emits job modification events for [SCM Export](/manual/projects/scm/git.md#git-export-configuration). In projects configured with [SCM Import](/manual/projects/scm/git.md#git-import-configuration), a warning notification reminds you that uncommitted moves will be reverted on the next import unless committed to the repository.

#### Same-Name Jobs and Overwrite

Rundeck does not require job names to be unique within a group:

- **Overwrite existing jobs unchecked (default)**: Moved jobs coexist with any jobs of the same name already in the target group. A warning notification lists the jobs that now share a name in that group, because Job Reference steps configured to match by name rather than UUID may run the wrong job.
- **Overwrite existing jobs checked**: After a job moves, any pre-existing job with the same name in the target group is deleted. As with bulk job deletion, the replaced job's past executions remain in [Activity](/manual/08-activity.md) history (unlinked from the deleted job), while its job definition, statistics, and uploaded option files are removed. Jobs included in the same move selection are never deleted; if two selected jobs share a name or a selected job conflicts with another selected job already in the target group, the conflicting move fails instead.

#### Permissions

Moving jobs requires the following [Access Control Policy](/administration/security/authorization.md) permissions in the project context:

- `update` on each selected `job` in its current group.
- `create` and `update` on `job` matching the target group.
- When **Overwrite existing jobs** is enabled and a same-name job exists in the target group: `delete` on both the generic `resource` (`kind: job`) and on `job` matching the target group. If the caller lacks `delete` permission on the conflicting job, the move is rejected before any changes are made.

<details>
<summary>Example ACL policy for moving jobs between groups</summary>

The following project-context policy allows `ops-team` to move jobs within `ops/*` groups, including overwriting existing same-name jobs:

```acl
description: Allow moving and overwriting jobs across ops groups
context:
  project: my-project-name
for:
  resource:
  - equals:
      kind: job
    allow: [read, delete]
  job:
  - match:
      group: 'ops(/.*)?'
    allow: [read, view, create, update, delete]
by:
  group: ops-team
```

Omit `delete` from both `resource` and `job` to allow moving jobs without permitting overwrites.

</details>

## Job UUIDs

When created, each new job will be assigned a unique universal identifier (UUID). If you are writing the Job definition using one of the supported formats you can assign the UUID yourself.

You can use the UUID to make sure that when you rename or change the group for
your job in your job definition, it will modify the correct job in the server.

The UUID is also useful when porting Job definitions between Rundeck instances.

::: warning
We do not require that this field is compliant with the UUID format but be careful creating custom UUIDs as this can lead to inconsistencies in job loading.
:::

## Listing and filtering Jobs

All Job activity begins on the main "Jobs" page inside Rundeck. After
logging in, press the "Jobs" tab in the top navigation bar and any
Jobs you are authorized to see will be displayed.

If the Jobs were defined inside groups, you will see the listing
grouped into a folder like structure. These folders represent the Job
groups described earlier. You can navigate these folders by pressing
the folder icon to reveal its contents.

Once you have navigated to a Job, you will see its name, possibly its
description and a summary total of how many times it has been executed.

Clicking on the job name will expand the window to show the Job
detail. You will see a button bar containing icons representing the
actions you are able to perform. Other Job detail will include what
command(s) it will run, filter expressions and other dispatcher options.

### Filtering Jobs

The Job page lets you search for Jobs using the Filter option.

Click the "Filter" link to show the filter options:

![Job filter form](/assets/img/fig0317.png)

This will show the Filter fields. Enter a value in any of the filter fields:

- Job Name: the name of the job
- Group: the name of the job group
- Description: Job description text
- Scheduled: Include jobs that have been scheduled.

You can type a substring or a regular expression in any of these
fields.

After pressing the "Filter" button, the Job list will be filtered to
include only the matching jobs.

![Job filtered list](/assets/img/fig0318.png)

To refine the filter, click on the blue-outlined Filter description,
and change the filter fields.

To reset the filter and go back to the full job page, click the
"Clear" button in the Filter fields.

## Running a Job

Navigate to the desired Job
from the filtered listing and then press the
"Run" icon to immediately run the Job.
If you do not see the Run icon, it
means your login does not have "run" privileges for that job.

![Job run button](/assets/img/fig0319.png)

If you navigated to the separate job page, press
the "Run" button there.

![Job run button](/assets/img/fig0319-b.png)

The Run job dialog allows you to input Job options if any,
Log level, Nodes selection and how you want to follow the execution.

### Choose execution options

Jobs can be defined to prompt the user for options. This page contains
a form presenting any of these Job options.

Some options will have default values while others may present you
with a menu of choices. Some options are optional while others are
required. Lastly, there might be a pattern governing what values are
acceptable.

If there are any such Job options, you can change them here before
proceeding with the execution.

When you are ready, press "Run Job Now". The job will enter
the execution queue and you can track its execution in the
Activity section of the page, or by going to the [Activity](/manual/08-activity.md) page.

### Following Running Jobs

Once you have started running a Job, you can follow the Job's output
in the Execution page.

![Job execution output](/assets/img/fig0319-c.png)

On the Jobs list page, look in the "Running" tab in the Activity section of the page
and click the execution ID's progress bar.

If you pressed the "run" button from the Job's detail page, or you selected to "Follow execution" when you ran the job, your
browser will already have been directed to the Execution Follow page.

## Viewing Job detail

A Job's definition can be shown by clicking on the Definition
tab in the Job Show page or in the Execution page.

![Job definition](/assets/img/fig0320.png)

The information in the Job detail view includes:

- Steps the job will execute
- Options presented to the user at the time of job run
- Node filter expression with a button to show the matched nodes
- Job UUID
- Creation date
- Statistics about the job executions

Pressing the "Show Matches" link will display the list of Nodes where the Job will run.

## Job history

In the Job page, you can see the outcome of previous executions of
Jobs by looking at the Activity section.

You can click on any past execution in the list to see the full execution for that job run.

You can also navigate to the Activity page from the top navigation bar and use the
search filter to find executions by typing in the job name.

![Job executions matches](/assets/img/fig0310.png)

The Jobs page also contains all executions for the job group shown.

## Killing Jobs

Jobs that are currently running can be Killed immediately.

WARNING: This feature should be used with caution, as it forcibly
kills the Java Thread that the Job is running on.

From the Activity view Now Running section, or in the Job execution
follow page, click on the "Kill Job" button for the running Job.

When prompted "Really kill this job?" Click the "Yes" button.

The Job will terminate with a "Killed" completion status.

> **Note:** Killing a job does not guarantee that child processes on the node will also be terminated. This is an architectural limitation of how Rundeck interacts with the underlying OS and remote executors.

![Job definition](/assets/img/fig0319-d.png)
