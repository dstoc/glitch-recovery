// @license
// Copyright (c) 2017 Google Inc. All rights reserved.
// This code may only be used under the BSD style license found at
// http://polymer.github.io/LICENSE.txt
// Code distributed by Google as part of this project is also
// subject to an additional IP rights grant found at
// http://polymer.github.io/PATENTS.txt

"use strict";

var defaultPriotity = "2";

defineParticle(({Particle}) => {
  return class GetAllRocks extends Particle {
    setViews(views) {
      this.on(views, 'issues', 'change', async (e) => {
        var issuesView = views.get("issues");
        let issuesMap = {};
        let issuesList = await issuesView.toList();
        issuesList.forEach(issue => {
          issuesMap[issue.url.match(/.*\/([0-9]+)/)[1]] = issue;
        });
        
        var tasksView = views.get("tasks");
        let tasksList = await tasksView.toList();
        let taskPriorities = {};
        tasksList.forEach(task => {
          taskPriorities[task.githubIssueId] = task.priority;
        });

        tasksView.clear();
        let Task = tasksView.entityClass;
        let issuesByRock = {};
        issuesList.forEach(issue => {
          let issueId = issue.url.match(/.*\/([0-9]+)/)[1];
          let task = new Task({
            name: issue.title,
            rockUrl: issue.milestone,
            priority: taskPriorities[issueId] || defaultPriotity,
            githubIssueId: issueId
          });
          if (!issuesByRock[task.rockUrl]) {
            issuesByRock[task.rockUrl] = [];
          }
          issuesByRock[task.rockUrl].push(task.githubIssueId);
          tasksView.store(task);
        });
        
        var rocksView = views.get("rocks");
        let rocksList = await rocksView.toList();
        let rocksMap = {};
        rocksList.forEach(rock => {
          rocksMap[rock.githubMilestoneId] = rock.priority;
        });
        rocksView.clear();
        Object.keys(issuesByRock).forEach(rockUrl => {
          
        });
      });
    }
  }
});
