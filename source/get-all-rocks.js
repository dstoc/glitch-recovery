// @license
// Copyright (c) 2017 Google Inc. All rights reserved.
// This code may only be used under the BSD style license found at
// http://polymer.github.io/LICENSE.txt
// Code distributed by Google as part of this project is also
// subject to an additional IP rights grant found at
// http://polymer.github.io/PATENTS.txt

"use strict";

var defaultRockPriority = "1";
var defaultTaskPriority = "2";

defineParticle(({Particle}) => {
  return class GetAllRocks extends Particle {
    setViews(views) {
      this.on(views, 'issues', 'change', async (e) => {
        debugger;
        var issuesView = views.get("issues");
        let issuesMap = {};
        let issuesList = await issuesView.toList();
        issuesList.forEach(issue => {
          issuesMap[issue.url.match(/.*\/([0-9]+)/)[1]] = issue;
        });

        let issuesByRock = {};
        var tasksView = views.get("tasks");
        let tasksList = await tasksView.toList();
        let taskPriorities = {};
        let taskIds = {};
        tasksList.forEach(task => {
          taskPriorities[task.githubIssueId] = task.priority;
          
          // Find the corresponding issue from issues list.
          if (issuesMap[task.githubIssueId]) {
            let issue = issuesMap[task.githubIssueId];
            if (issue.title != task.name || issue.milestone != task.rockUrl) {
              tasksView.remove(task);
            }
          }
          taskIds[task.githubIssueId] = true;

          if (!issuesByRock[task.rockUrl]) {
            issuesByRock[task.rockUrl] = [];
          }
          issuesByRock[task.rockUrl].push(task.githubIssueId);
        });

        let Task = tasksView.entityClass;
        Object.keys(issuesMap).forEach(issueId => {
          // This is a new issue, or an updated issues that was removed from tasks view.
          if (!taskIds[issueId]) {    // !taskPriorities[issueId]) {
            let issue = issuesMap[issueId];
            let task = new Task({
              name: issue.title,
              rockUrl: issue.milestone,
              priority: taskPriorities[issueId] || defaultTaskPriority,
              githubIssueId: issueId
            });
            tasksView.store(task);
            if (!issuesByRock[task.rockUrl]) {
            issuesByRock[task.rockUrl] = [];
          }
          issuesByRock[task.rockUrl].push(task.githubIssueId);

          }
        });
        tasksList = await tasksView.toList();  // for debugging ONLY.

        //tasksView.clear();
        // let Task = tasksView.entityClass;
//        let issuesByRock = {};
        // issuesList.forEach(issue => {
        //   let issueId = issue.url.match(/.*\/([0-9]+)/)[1];
        //   let task = new Task({
        //     name: issue.title,
        //     rockUrl: issue.milestone,
        //     priority: taskPriorities[issueId] || defaultTaskPriority,
        //     githubIssueId: issueId
        //   });
        //   if (!issuesByRock[task.rockUrl]) {
        //     issuesByRock[task.rockUrl] = [];
        //   }
        //   issuesByRock[task.rockUrl].push(task.githubIssueId);
        //   tasksView.store(task);
        // });
        // tasksList = await tasksView.toList();  // for debugging ONLY.
        
        var rocksView = views.get("rocks");
        let rocksList = await rocksView.toList();
        let rocksMap = {};
        rocksList.forEach(rock => {
          rocksMap[rock.githubMilestoneId] = rock.priority;
        });
        //rocksView.clear();
        let Rock = rocksView.entityClass;
        Object.keys(issuesByRock).forEach(rockUrl => {
          let rockId = rockUrl.match(/.*\/([0-9]+)/)[1];
          let rock = new Rock({
            name: `This is rock: ${rockId}`,  // TODO: need to fetch milestone name
            priority: rocksMap[rockUrl] || defaultRockPriority,
            githubIssueIds: issuesByRock[rockUrl].join(','),
            githubMilestoneId: rockId
          });
          rocksView.store(rock);
        });
        rocksList = await rocksView.toList();  /// for debugging ONLY.
      });
    }
  }
});
