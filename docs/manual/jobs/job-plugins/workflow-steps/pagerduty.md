# PagerDuty Workflow Steps (Commercial)

## What is PagerDuty?

PagerDuty is a software that provides incident response management services to IT operations teams. When an incident is created, PagerDuty makes it easy for IT teams to track that incident for the duration of its life. The Rundeck and PagerDuty integration allows teams to run diagnostic and corrective actions to minimize the duration of the incident, as well as get event notifications within PagerDuty.

## Plugin Configuration

To use the PagerDuty plugins: 
1. Generate a PagerDuty [API Access Key](https://support.pagerduty.com/docs/api-access-keys)
2. Add that key to [Key Storage](/manual/key-storage/index).
3. Follow the steps outlined in [Plugin Configuration](/manual/plugins) to select the PagerDuty plugin suite and then select the PagerDuty API Access Key from Key Storage.

:::tip For OSS Users 
The PagerDuty plugins can be configured in the Project configuration settings by navigating to:

**Project Settings** -> **Edit Configuration** -> **Edit Configuration File** and adding the following property:<br>
**`project.pagerduty.api_key_path=keys/pd/api`**

The plugins can also be defined at the system level by adding the following to the **`framework.properties`** file:<br>
**`pagerduty.api_key_path=keys/pd/api`**

In both cases, `keys/pd/api` represent the path in Key Storage where the PagerDuty API Access key resides.
:::

The sections below show each step as it appears in the job editor. To add a step, open the **Workflow** tab of a job, click **Add a step**, and choose it from the **Workflow Steps** list. Steps are named **PagerDuty / Category / Action** in that list.

## PagerDuty Incident Note

This step, named **PagerDuty / Incident / Note** in the step list, adds a note to an existing incident.

![PagerDuty - Incident Note](/assets/img/pagerduty_note.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Email**: A valid PagerDuty user email address. Required when you use a general API key.
- **Incident ID**: The ID of the incident to add the note to.
- **Note**: The note to add to the incident. Characters from any language, including emoji, are sent to PagerDuty as written. If the note is empty, the text `<empty message>` is added instead.

## PagerDuty Incident Update

This step, named **PagerDuty / Incident / Update** in the step list, acknowledges, resolves, escalates, or reassigns an existing incident.

![PagerDuty - Incident Update](/assets/img/pagerduty_update.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Email**: A valid PagerDuty user email address. Required when you use a general API key.
- **Incident ID**: The ID of the incident to update.
- **Status**: The new status of the incident, **acknowledged** or **resolved**.
- **Resolution**: Resolution notes to add if the incident is resolved.
- **Priority**: The priority to set on the incident, from **P1** to **P5**. Leave this set to **--None Selected--** to keep the incident's current priority.
- **Escalation Level**: Escalate the incident to this level in its escalation policy.
- **Assignees**: A comma-separated list of users to assign to the incident.

## PagerDuty Update Status

This step, named **PagerDuty / Status / Update** in the step list, creates a new status update on an existing incident.

![PagerDuty - Update Status](/assets/img/pagerduty_status.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Email**: A valid PagerDuty user email address. Required when you use a general API key.
- **Incident ID**: The ID of the incident to add the status update to.
- **Message**: The text of the status update.

## PagerDuty Escalate Incident

This step, named **PagerDuty / Incident / Escalate** in the step list, escalates an incident to a given level of its escalation policy.

![PagerDuty - Escalate Incident](/assets/img/pagerduty-escalate-incident.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Email**: A valid PagerDuty user email address. Required when you use a general API key.
- **Incident ID**: The ID of the incident to escalate.
- **Escalation Level**: Escalate the incident to this level in its escalation policy.

## PagerDuty Update Escalation Policy

This step, named **PagerDuty / Incident / Update Escalation Policy** in the step list, changes the escalation policy on an incident.

![PagerDuty - Update Escalation Policy](/assets/img/pd-update-escalation.png)

- **Requester**: The email address of the requester for the update. It must be the same user as the API key. Set it on the job or in the PagerDuty plugin group.
- **Incident ID**: The ID of the incident to update.
- **Escalation Policy**: The escalation policy to update the incident to.
- **API Key** (optional): The PagerDuty general access or user API key. If left blank, the step uses the API key from the PagerDuty plugin group.

## PagerDuty Add Additional Responders

This step, named **PagerDuty / Incident / Add Responders** in the step list, adds responders, either users or an escalation policy, to an incident.

![PagerDuty - Add Responders](/assets/img/pd-add.png)

- **Requester** (required): The requester for the update. It must be the same user as the API key.
- **Incident ID** (required): The ID of the incident to add responders to.
- **Message** (required): A message for the new responders on the incident.
- **Escalation Policy**: The escalation policy to add to the incident.
- **User**: The user to add as a responder to the incident.
- **API Key** (required): The API key for the account that the incident is in.

## PagerDuty Run Response Play

This step, named **PagerDuty / Incident / Run Response Play** in the step list, runs a response play on an incident.

![PagerDuty - Run Response Play](/assets/img/pagerduty-run-response-play.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Email**: A valid PagerDuty user email address. Required when you use a general API key.
- **Response Play ID**: The ID of the response play to run.
- **Incident ID**: The ID of the incident to run the response play on.

## PagerDuty Start Incident Workflow

This step, named **PagerDuty / Incident / Start Incident Workflow Instance** in the step list, starts an incident workflow on an incident.

![PagerDuty - Start Incident Workflow](/assets/img/pagerduty-start-incident-workflow.png)

- **API Key**: The PagerDuty general access or user API key. Click **Select...** to choose a key from Key Storage.
- **Incident Workflow ID**: The ID of the incident workflow to start.
- **Incident ID**: The ID of the incident the incident workflow should run for.

## PagerDuty Get Incident

This step, named **PagerDuty / Incident / Get** in the step list, retrieves information about an incident so that later steps can use it.

![PagerDuty - Get Incident](/assets/img/pd-get.png)

- **Incident ID**: The ID of the incident to get.
- **API Key** (required): The API key for the account that contains the incident.
- **Include options**: Select any of the following to add that data to the response. By default none are selected.
  - **Include first trigger log entry**: The full log entry that describes how the incident was triggered.
  - **Include acknowledgers**: The users who last acknowledged the incident.
  - **Include agents**: The user, or the app, that triggered or last modified the incident.
  - **Include assignees**: The users currently assigned to the incident.
  - **Include conference bridge**: The conference bridge data attached to the incident.
  - **Include custom fields**: The incident's custom field values.
  - **Include escalation policies**: The full escalation policy object attached to the incident.
  - **Include priorities**: The full priority object attached to the incident.
  - **Include services**: The full service object attached to the incident.
  - **Include teams**: The full team objects attached to the incident.
  - **Include users**: The full user objects referenced by the incident.

## PagerDuty Update Custom Field

This step, named **PagerDuty / Incident / Update Custom Field** in the step list, sets custom field values on an existing incident.

![PagerDuty - Update Custom Field](/assets/img/pd-update-custom-field.png)

- **Incident ID**: The ID of the incident to update.
- **Custom Fields**: The custom fields to set. Click **Add Custom Field**, enter a **Field Key**, and optionally a **Field Label** (if left blank, the key is shown as the label) and a **Description** (if left blank, one is generated from the key). Then enter a value for each field you added. The **Field Key** must be the name of a custom field that is defined in PagerDuty.
- **API Key** (required): The API key for the account that contains the incident. If you leave it blank, the step uses the API key from the PagerDuty plugin group, then the project settings, then the system settings. If no key is found, the step fails.

If the Custom Fields list is empty, or a field has no key or no value, the step fails with a message that names the problem. If PagerDuty returns an error, the step fails and the message includes the HTTP status code. To see the request and the response that the step sends and receives, run the job with the log level set to **Debug**.

## PagerDuty Send Event

This step, named **PagerDuty / Event / Send** in the step list, triggers, acknowledges, or resolves an alert using the PagerDuty Events API v2.

![PagerDuty - Send Event](/assets/img/pagerduty-send-event.png)

- **Dedupe Key**: Applies all events with a matching dedupe key to the same open alert.
- **Integration Key**: The service integration key (v2) for the service that receives the event. Click **Select...** to choose a key from Key Storage.
- **Event Action**: **trigger**, **acknowledge**, or **resolve**. Trigger creates or updates an alert on the service. Acknowledge and resolve update an existing alert and require a matching **Dedupe Key**.
- **Severity**: The perceived severity of the alert: **critical**, **warning**, **error**, or **info**. It is used on trigger and ignored for acknowledge and resolve.
- **Event Summary**: The alert description. The default sends execution information, but it can be any text.
- **Source**: The source that created the event. The default is the job name.
- **Component**: The part or component of the affected system that is broken.
- **Group**: A cluster or grouping of sources. For example, the sources `prod-datapipe-02` and `prod-datapipe-03` might both be part of `prod-datapipe`.
- **Class**: The class or type of the event.
- **Images**: A comma-separated list of image URLs to include in the event.

> Note: to send events to PagerDuty services hosted in different regions, add the URL in a property called `framework.pagerduty.service.url` in the `framework.properties` file, located in `$RDECK_BASE/etc/`.

```bash
framework.pagerduty.service.url = https://events.eu.pagerduty.com
```

## PagerDuty Send Change Event

This step, named **PagerDuty / Service / Send a Change Event** in the step list, records a change, such as a deployment, on a PagerDuty service's timeline so it can be correlated with incidents. It never pages anyone or creates an incident.

![PagerDuty - Send Change Event](/assets/img/pd_changevent.png)

- **Routing Key**: The integration key for an integration on the service where the change event should be sent. The step uses only this key to authenticate, so no API Key is needed.
- **Summary**: A brief text summary of the event.
- **Source**: The unique name of the location where the change occurred.
- **Custom Fields**: Any custom fields to include in the change event. Click **Add Custom Field**, enter a **Field Key** (for example `environment`, which must be unique in the list), and optionally a **Field Label** (if left blank, the key is shown as the label) and a **Description** (if left blank, one is generated from the key). Then enter a value for each field you added.

> Note: to send events to PagerDuty services hosted in different regions, add the URL in a property called `framework.pagerduty.service.url` in the `framework.properties` file, located in `$RDECK_BASE/etc/`.

```bash
framework.pagerduty.service.url = https://events.eu.pagerduty.com
```

## PagerDuty Create User

This step, named **PagerDuty / User / Create** in the step list, creates a PagerDuty user.

![PagerDuty - Create User](/assets/img/pagerduty-user-create.png)

- **Email**: The user's email address.
- **Name**: The name of the user.
- **Color**: The schedule color. To see the available values, edit an existing user in PagerDuty.
- **Role**: The user role. The account must have the `read_only_users` ability to set a user as `read_only_user` or `read_only_limited_user`, and must have advanced permissions abilities to set a user as `observer` or `restricted_access`.
- **Title**: The user's title.
- **Description**: The user's bio.
- **API Key** (required): The API key for an account that has rights to create users.

## PagerDuty Update User

This step, named **PagerDuty / User / Update** in the step list, updates a PagerDuty user.

![PagerDuty - Update User](/assets/img/pagerduty-user-update.png)

- **user ID**: The ID of the user to update.
- **Email**: The user's email address.
- **Name**: The name of the user.
- **Color**: The schedule color. To see the available values, edit an existing user in PagerDuty.
- **Role**: The user role. The same ability requirements as in **PagerDuty Create User** apply.
- **Title**: The user's title.
- **Description**: The user's bio.
- **API Key** (required): The API key for an account that has rights to update users.

:::tip User ID
The user ID is not the user's email address or login name. You can find it in the URL of the user's profile in PagerDuty, or by running **PagerDuty Get Users (List)** with the user's email address as the filter.
:::

## PagerDuty Delete User

This step, named **PagerDuty / User / Delete** in the step list, deletes a PagerDuty user.

![PagerDuty - Delete User](/assets/img/pagerduty-user-delete.png)

- **User ID**: The unique ID of the user to delete. This is not the login name or email address.
- **API Key** (required): The API key for an account that has rights to delete users. It can also be set using Config Management.

## PagerDuty Get User

This step, named **PagerDuty / User / Get** in the step list, retrieves a PagerDuty user.

![PagerDuty - Get User](/assets/img/pagerduty-user-get.png)

- **User ID**: The ID of the user to get. This is not the login name or email address.
- **API Key** (required): The API key for an account that has rights to read users. It can also be set using Config Management.

## PagerDuty Get Users (List)

This step, named **PagerDuty / Users / List** in the step list, returns a list of PagerDuty users.

![PagerDuty - Get Users List](/assets/img/pagerduty-users-list.png)

- **Team ids**: An array of team IDs, for example `KSDJ56,SKDJ56,AKSJF67`. Only results related to these teams are returned. The account must have the teams ability to use this parameter.
- **Filter**: A unique query to find a list of users, for example an email address. In the editor this field is labeled "Filters the result, showing only the tags whose labels match the query."
- **API Key** (required): The API key for the account that contains the users. It can also be set using Config Management.
