# WarmRoute

WarmRoute compares walks on a fictional campus during clear, cold and foggy conditions. Winter walks through exposed or unlit paths can be less comfortable even when they are shorter. The planner shows each route's estimated time, distance, shelter and lighting so a walker can choose.

## Run

Requires Node.js 22 or later.

```sh
npm ci
npm start
```

Open http://127.0.0.1:8766. The demo is local and uses fictional locations and simulated conditions. Route estimates are illustrative.

## How it works

The backend scores each path segment by distance, adding a weather-dependent cost for uncovered or unlit stretches. Dijkstra's algorithm finds the lowest-cost route. The UI also shows the minimum-distance route when the results differ. Walking time uses a fixed pace of 78 metres per minute.

For North Hostel to Library, clear conditions recommend the 565 m direct route (8 minutes). In the cold scenario, the covered 695 m route takes about a minute longer and offers continuous cover and lighting in the demo dataset.

## AWS integration

The prototype runs the Lambda handler locally. AWS's open-source Powertools for AWS Lambda emits structured request logs and Embedded Metric Format metrics on each route comparison. The AWS SAM template packages the same handler as a Lambda function behind API Gateway HTTP API. A cloud deployment was not used to produce the demo results.

```sh
node server.mjs --smoke
```

## Credits

Fictional campus data and code developed for Winter Hacks 2026. ChatGPT assisted with ideation, coding, verification and demo materials. OpenAI ImageGen produced the UI concept. AWS Lambda Powertools is licensed under Apache-2.0.
