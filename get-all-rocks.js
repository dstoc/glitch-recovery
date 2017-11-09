// @license
// Copyright (c) 2017 Google Inc. All rights reserved.
// This code may only be used under the BSD style license found at
// http://polymer.github.io/LICENSE.txt
// Code distributed by Google as part of this project is also
// subject to an additional IP rights grant found at
// http://polymer.github.io/PATENTS.txt

"use strict";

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
        let tasksPriorities = {};
        tasksList.forEach(task => {
          tasksPriorities[task.githubIssueId] = task.priority;
        });

        tasksView.clear();
        issuesList.forEach(issue => {
          let task = 
        }
//         Object.keys(issuesMap).forEach(issueId => {
//           if (tasksMap[issueId]) {
//             // This is an already known task
            
//           } else {
//             // This is a new task.
            
            
//           }
//         });
        
        var rocksView = views.get("rocks");
        
      });
    }
  }
});
