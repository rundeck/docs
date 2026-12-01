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

## PagerDuty Incident Note

This job step allows users to add a note to an existing PagerDuty incident.

![PagerDuty - Add Note](/assets/img/pagerduty_note.png)

- **API Key**: The API key associated with the PagerDuty account. In PagerDuty go to Configuration, select API access and either create a new key or use an existing one.
- **Email**: The email address associated with the API key (whichever user was logged in when the key was created). Required when using a general API key.
- **Incident ID**: The ID of the incident to add a note to
- **Note**: The note to add to the incident. Characters from any language, including emoji, are sent to PagerDuty as written. If the note is empty, the text `<empty message>` is added instead.

## PagerDuty Escalate Incident

![PagerDuty - Escalate Incident](/assets/img/pagerduty-escalate-incident.png)

- **API Key**
: The API key for the account that contains the incident to update.

- **Email**
: The email address associated with the API token (whichever user was logged in when the token was created)

- **Escalation Leve**
: The level of the escalation policy that the incident should be escalated to.

- **Incident ID**
: The ID of the incident to run the response play for.

## Start Incident Workflow 

- **Incident Workflow ID**
: The ID of the incident workflow to start.

- **Incident ID**
: The ID of the incident for which the Incident Workflow should run.

- **API Key**
: Optionally define the PagerDuty API Key here. By default, the API Key is used from the PagerDuty integration configuration at the Project or System levels.

## PagerDuty Run Response Play

![PagerDuty - Run Response Play](/assets/img/pagerduty-run-response-play.png)

- **API Key**
: The API key for the account that contains the incident to update.

- **Email**
: The email address associated with the API token (whichever user was logged in when the token was created)

- **Response Play ID**
: The ID of the response play to be run in response to the incident.

- **Incident ID**
: The ID of the incident to run the response play for.

## PagerDuty Send Event

![PagerDuty - Send Event](/assets/img/pagerduty-send-event.png)

- **Dedupe Key**
: If a dedupe key is specified, it applies all events with matching dedupe key to the same open alert

- **Integration Key**
: This is the integration key for the account where the incident is

- **Event Action**
: These are the possible actions to take when creating the event. The options are trigger, acknowledge, and resolve.

- **Severity**
: This is the current severity level of the event. The options are critical, warning, error, info.

- **Event Summary**
: This is the summary for the event. The default sends execution information as the summary, but it can be anything.

- **Source**
: This is the source that created the event. By default, it is the job name, but it can be anything.

- **Component**
: This is where to specify the part or component of the affected system is broken.

- **Group**
: If something is specified here, it allows for a cluster or grouping of sources. For example, sources "prod-datapipe-02" and "prod-datapipe-03" might both be part of "prod-datapipe".

- **Class**
: The class/type of the event.

- **Images**
: This is a comma separated list of image URLS to include in the event.

> Note: to send events to PagerDuty services hosted in different regions, you will need to add the URL in a property called: framework.pagerduty.service.url, inside the framework.properties file, located in $RDECK_BASE/etc/ .

E.g.:
```bash
framework.pagerduty.service.url = https://events.eu.pagerduty.com
```

## PagerDuty Update Status

This job step allows users to update the status of an existing PagerDuty incident.

![PagerDuty - Update Status](/assets/img/pagerduty_status.png)

- **API Token**: The API token associated with the PagerDuty account
- **Email**: The email address associated with the API token (whichever user was logged in when the token was created)
- **Incident ID**: The ID of the incident to want to add a note to
- **Message**: This is where to update the status (acknowledged or resolved)

## PagerDuty Incident Update

This job step allows users to update an existing PagerDuty incident.

![PagerDuty - Incident Update](/assets/img/pagerduty_update.png)

- **API Key**: The API key associated with the PagerDuty account
- **Email**: The email address associated with the API key (whichever user was logged in when the key was created). Required when using a general API key.
- **Incident ID**: The ID of the incident to update
- **Status**: This is where to update the status (acknowledged or resolved)
- **Resolution**: If the incident was resolved, this is where to add the resolution notes
- **Priority**: The priority to set on the incident, from **P1** to **P5**. Leave this set to **--None Selected--** to keep the incident's current priority.
- **Escalation Level**: Escalate the incident to this level in its escalation policy
- **Assignees**: This is where to specify assignees, each separated by a comma

## PagerDuty Update Custom Field

This job step, named **PagerDuty / Incident / Update Custom Field** in the step list, sets custom field values on an existing PagerDuty incident.

![PagerDuty - Update Custom Field](/assets/img/pd-update-custom-field.png)

- **Incident ID**: The ID of the incident to update.
- **Custom Fields**: The custom fields to set. Click **Add Custom Field**, enter a **Field Key**, and optionally a **Field Label** (if left blank, the key is shown as the label) and a **Description** (if left blank, one is generated from the key). Then enter a value for each field you added. The **Field Key** must be the name of a custom field that is defined in PagerDuty.
- **API Key**: The API key for the account that contains the incident. This is required. If you leave it blank, the step uses the API key from the PagerDuty plugin group, then the project settings, then the system settings. If no key is found, the step fails.

If the Custom Fields list is empty, or a field has no key or no value, the step fails with a message that names the problem. If PagerDuty returns an error, the step fails and the message includes the HTTP status code. To see the request and the response that the step sends and receives, run the job with the log level set to **Debug**.

## PagerDuty Get Incident

![PagerDuty - Get Incident](/assets/img/pd-get.png)

This job step retrieves information about an incident so that later steps can use it.

- **Incident ID**: The ID of the Incident to get information on.
- **API Key**: The API key for the account that contains the incident. This is required.
- **Include options**: Select any of the following to add that data to the incident in the response. By default none are selected.
  - **Include first trigger log entry**: The log entry that describes how the incident was triggered.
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

## PagerDuty Update Escalation Policy

This job step allows users to update the escalation policy on a given incident.

![PagerDuty - Update Escalation](/assets/img/pd-update-escalation.png)

- **Escalation Policy**: This is the new escalation policy for the incident to use.
- **Incident ID**: The ID of the incident to update the escalation policy on.
- **API Key**: The API key for the account that contains the incident to update.


## PagerDuty Add Additional Responders

This job step allows users to specify another escalation policy or another user to assign to an incident.

![PagerDuty - Update Escalation](/assets/img/pd-add.png)

- **Escalation Policy**: This is the new escalation policy for the incident to use.
- **Incident ID** (required): The ID of the incident to update the escalation policy on.
- **API Key**: The API key for the account that contains the incident to update.
- **User**: The user to assign to the incident.
- **Message** (required): A message to include when notifying the new responders
- **Requester** (required): The person requesting the new responders. This user must match the API key specified in key storage.


## PagerDuty Send Change Event

This job step is named **PagerDuty / Service / Send a Change Event** in the step list. It records a change, such as a deployment, on a PagerDuty service's timeline so it can be correlated with incidents. It never pages anyone or creates an incident.

![PagerDuty - Send Change Event](/assets/img/pd_changevent.png)

- **Routing Key**: This is the integration key for an integration on a service. Specify the one for the service where the change event should be sent. The step uses only this key to authenticate, so no API Key is needed.
- **Summary**: A brief text summary of the event.
- **Source**: The unique name of the location where the Change Event occurred.
- **Custom Fields**: Any custom fields to include in the change event. Click **Add Custom Field**, enter a **Field Key** (for example `environment`, which must be unique in the list), and optionally a **Field Label** (if left blank, the key is shown as the label) and a **Description** (if left blank, one is generated from the key). Then enter a value for each field you added.

> Note: to send events to PagerDuty services hosted in different regions, you will need to add the URL in a property called: framework.pagerduty.service.url, inside the framework.properties file, located in $RDECK_BASE/etc/ .

E.g.:
```bash
framework.pagerduty.service.url = https://events.eu.pagerduty.com
```

## PagerDuty Send Impact Metric

![PagerDuty - Send Impact Metric](/assets/img/pd_impactmetric.png)

>> Note: this feature has been deprecated by PagerDuty and will be removed in a future version of Rundeck.

- **Value**: This is the value to be appended to the impact metric.
- **Metric ID**: The ID of the metric that you want to be updated.
- **API Key**: The API key for the account that contains the incident to update.

## PagerDuty Create User

- **Email**: This is the unique email address for the new user to be created.
- **Name**: Full Name of the user
- **Color**: This is the schedule color for the user. There is a long list of string values available for this.  Edit an existing user to see options.
- **Role**: The PagerDuty role to assign this new user.
- **Title**: User's Job Title
- **Description**: A description of the user.
- **API Key**: The User API Key that corresponds to an account with rights to create/invite new user accounts.

## PagerDuty Update User

- **User ID**: This is the unique ID associated with the user (Required)
- **Email**: This is the unique email address for the new user to be created.
- **Name**: Full Name of the user
- **Color**: This is the schedule color for the user. There is a long list of string values available for this.  Edit an existing user to see options.
- **Role**: The PagerDuty role to assign this new user.
- **Title**: User's Job Title
- **Description**: A description of the user.
- **API Key**: The User API Key that corresponds to an account with rights to update new user accounts.

> Note: The User ID is not the user's email address. The Unique ID can be found in the URL of the User's profile or by issuing a Get List with their email as a filter.

## PagerDuty Delete User

- **User ID**: This is the unique ID associated with the user
- **API Key**: The User API Key that corresponds to an account with rights to delete new user accounts.

> Note: The User ID is not the user's email address. The Unique ID can be found in the URL of the User's profile or by issuing a Get List with their email as a filter.

## PagerDuty Get User

- - **User ID**: This is the unique ID associated with the user
- **API Key**: The User API Key that corresponds to an account with rights to query user accounts.

> Note: The User ID is not the user's email address. The Unique ID can be found in the URL of the User's profile or by issuing a Get List with their email as a filter.

## PagerDuty Get Users (List)

- **Team Ids**: An array of team IDs. Only results related to these teams will be returned. Account must have the teams ability to use this parameter. (KSDJ56,SKDJ56,AKSJF67)
- **Filter**: A unique query to find a list of users.  Example: `email@your.domain` would return a user with that email address.
