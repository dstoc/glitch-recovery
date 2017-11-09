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
      this.on(views, 'issues', 'change', e => {
        var issuesView = views.get("issues");
        let issuesMap = {};
        issuesView.toList().forEach(issue => {
          issuesMap[issue.url.match()] = issue;
        });
        
        var tasksView = views.get("tasks");
        let tasksMap = {};
        tasksView.toList().forEach(task => {
          tasksMap[task.githubIssueId] = task;
        });

        
        var rocksView = views.get("rocks");
        
      });
    }
  }
});
