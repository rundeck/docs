## Runner High Availability

The Runners poll for available work, and retrieve all available work items for the Rundeck instance. Tasks that have not yet been received by a Runner remain available for an eligible Runner or Replica to pick up on a later poll.

After a Runner receives tasks, it queues them locally in memory and executes them with a [tunable maximum number](/administration/runner/runner-management/managing-runners.md#runners-status) of simultaneous operations (default: 50). The local queue is not persisted: if a Runner is stopped or restarted, operations that were queued or running on it are not resumed. Affected steps can remain running until the server's report timeout expires, and then fail with `IOFailure: Runner did not deliver reports in the configured timeout period`.

If multiple Runners match the tags set for a Job in the runner filter, then the “best” Runner is selected. Currently the “best” evaluation simply takes into account whether a Runner is Healthy based on the last checkin timestamp, and sorts them by the number of in-flight operations. The runner with least number of running operations, or if there is a tie, the most recent checkin is selected to execute the job. This behavior may be changed in the future.

