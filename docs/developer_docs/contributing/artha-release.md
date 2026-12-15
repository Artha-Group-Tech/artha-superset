---
title: Artha Superset Release
description: Validate and release the Artha fork after synchronizing Apache Superset development changes.
---

<!--
Licensed to the Apache Software Foundation (ASF) under one
or more contributor license agreements.  See the NOTICE file
distributed with this work for additional information
regarding copyright ownership.  The ASF licenses this file
to you under the Apache License, Version 2.0 (the
"License"); you may not use this file except in compliance
with the License.  You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing,
software distributed under the License is distributed on an
"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, either express or implied.  See the License for the
specific language governing permissions and limitations
under the License.
-->

# Artha Superset Release

This guide applies to the Artha fork and its staging and production workflows.
The December 15, 2026 synchronization incorporates Apache's development branch
through commit `e955901026f4a7aeca9cdb88117ca145c47298b9`. This is a development
snapshot; it does not represent an official Apache stable release. Deployment
images are identified by the fork's Git commit SHA.

## Validate the release candidate

Review the repository's `UPDATING.md` for migration and configuration changes
since the deployed revision. The synchronized Docker build defaults to Python
3.12; the frontend's `.nvmrc` and `package.json` define the Node and npm versions.
The `lean-artha` Docker target retains the PostgreSQL driver, DocumentDB driver
patch, and AWS CA bundle. Its DocumentDB patch locates the installed driver using
Python's installation paths and pins `pymongosql` to the validated `0.7.4` source.

Install development dependencies and run the required checks before pushing:

```bash
pre-commit run --all-files
docker build --target lean-artha -t artha-superset:release-candidate .
```

Keep local, uncommitted work separate from the release commit. Confirm that both
`helm/superset/values-stg.yaml` and `helm/superset/values-prod.yaml` still describe
the intended environment and that the workflow environment secrets are configured.

## Stage and promote

1. Back up the Superset metadata database before upgrading. Preserve the prior
   image SHA and configuration alongside the backup.
2. Push the validated release commit and manually run **Build & Deploy Superset
   to AWS (Staging)** against that revision. The workflow builds `lean-artha`,
   publishes the image with the commit SHA, and applies the staging Helm values.
3. Check the Helm initialization job and application pods. The chart's
   initialization job runs `superset db upgrade` and `superset init` after the
   install or upgrade. Verify `/health`, login, existing dashboards, DocumentDB
   dataset discovery and queries, and embedded dashboards in Fundflow, including
   mobile layouts if the mobile changes are included in the release.
4. After staging validation, manually run **Build & Deploy Superset to AWS
   (Production)** against the same Git revision. Check the production initialization
   job, application health, and the same dashboard and data-source flows.

A Helm rollback does not restore the metadata database. If the upgrade requires
database recovery, restore a compatible backup together with the previous image
and configuration.
