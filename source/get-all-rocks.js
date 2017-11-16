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
let defaultMilestoneId = "0";

defineParticle(({Particle}) => {
  return class GetAllRocks extends Particle {
    constructor() {
      super();
      this._rockById = {};
    }
    setViews(views) {
      let Task = views.get("tasks").entityClass;
      let getIssueId = (issue) => issue.url.match(/.*\/([0-9]+)/)[1];
      let getIssueMilestoneId = (issue) => issue.milestone ? issue.milestone.match(/.*\/([0-9]+)/)[1] : defaultMilestoneId;
      let issueToTask = (issue, priority) => {
        return new Task({
          name: issue.title,
          githubMilestoneId: getIssueMilestoneId(issue),
          priority: priority || defaultTaskPriority,
          githubIssueId: getIssueId(issue)
        });
      };

      let issuesCallback = async (e) => {
        if (!e.add && !e.remove) {
          // TODO: what is the event if an entity has changed???
          return;
        }

        let addedIssues = (e.add || []).map(t => t.rawData);
        let removedIssues = (e.remove || []).map(t => t.rawData);
        // TODO: what is the event if an entity has changed???

        var tasksView = views.get("tasks");
        let tasksList = await tasksView.toList();

        // Remove removed issues from tasks.
        removedIssues.forEach(issue => {
          let task = tasksList.find(task => task.githubIssueId == getIssueId(issue));
          if (task) {
            tasksView.remove(task);
            console.log('Removing task: ', getIssueId(issue));
          }
        });

        let newTasks = [];
        let updatedTasks = {};
        addedIssues.forEach(issue => {
          let task = tasksList.find(task => task.githubIssueId == getIssueId(issue));
          if (task) {
            // If task changed, remove and re-add it.
            if (issue.title != task.name || getIssueMilestoneId(issue) != task.githubMilestoneId) {
              newTasks.push(issueToTask(issue, task.priority));
              updatedTasks[task.githubIssueId] = true;
              tasksView.remove(task);
            }
          } else {
            // If task doesn't exist, add it.
            newTasks.push(issueToTask(issue));
          }
        });

        // Add new tasks, and re-append changed (and previously removed) tasks.
        newTasks.forEach(task => {
          console.log(`${updatedTasks[task.githubIssueId] ? 'Updating' : 'Adding'} task: ${task.githubIssueId}`);
          tasksView.store(task);
        });
      };
      views.get("issues").synchronize('change', issuesCallback, issuesCallback, this);
      
      let tasksCallback = async (e) => {
        if (!e.add && !e.remove) {
          // TODO: what is the event if an entity has changed???
          return;
        }
        let addedTasks = (e.add || []).map(t => t.rawData);
        let removedTasks = (e.remove || []).map(t => t.rawData);
        
        var rocksView = views.get("rocks");
        let tasksByRock = {};
        // Initialize map of { rockId => list of task IDs}
        Object.values(this._rockById).forEach(rock => {
          if (!tasksByRock[rock.githubMilestoneId]) {
            tasksByRock[rock.githubMilestoneId] = {};
          }
          if (rock.githubIssueIds) {
            rock.githubIssueIds.split(',').forEach(taskId => {
              if (!!taskId) {
                tasksByRock[rock.githubMilestoneId][taskId] = true;
              } else {
                console.log('bad task ID?');
              }
            });
          }
        });
        // Delete removed tasks from the map.
        removedTasks.forEach(removedTask => {
          if (tasksByRock[removedTask.githubMilestoneId]) {
            delete tasksByRock[removedTask.githubMilestoneId][removedTask.githubIssueId];
          }
        });
        let newRockIds = [];
        // Add new tasks (and rocks, if applicable) to the map.
        addedTasks.forEach(addedTask => {
          if (!tasksByRock[addedTask.githubMilestoneId]) {
            tasksByRock[addedTask.githubMilestoneId] = {};
            newRockIds.push(addedTask.githubMilestoneId);
          }
          tasksByRock[addedTask.githubMilestoneId][addedTask.githubIssueId] = true;
        });

        let updatedRocks = {};
        Object.values(this._rockById).forEach(rock => {
          // If the updated tasks list for the rock is empty, remove the rock.
          // TODO: or do we want to keep it anyway? mark as resolved?.
          if (Object.keys(tasksByRock[rock.githubMilestoneId]).length == 0) {
            delete this._rockById[rock.githubMilestoneId];
            rocksView.remove(rock);
            console.log('Removing rock: ', rock.githubMilestoneId, ' (resolved).');
          } else {
            // The list of tasks for this rock changed. Remove it now, and re-add later.
            if (Object.keys(tasksByRock[rock.githubMilestoneId]).join(',') != rock.githubIssueIds) {
              newRockIds.push(rock.githubMilestoneId);
              rocksView.remove(rock);
              updatedRocks[rock.githubMilestoneId] = {'priority' : rock.priority};
            }
          }
        });
        // Add new rocks (or re-add updated ones that were just removed)
        let Rock = rocksView.entityClass;
        newRockIds.forEach(newRockId => {
          let rock =  new Rock({
            name: `This is "${newRockId}" rock`,
            priority: updatedRocks[newRockId] ? updatedRocks[newRockId].priority : defaultRockPriority,
            githubIssueIds: Object.keys(tasksByRock[newRockId]).join(','),
            githubMilestoneId: newRockId
          });
          console.log(`${updatedRocks[rock.githubMilestoneId] ? 'Updating' : 'Adding'} rock: ${newRockId}`);
          this._rockById[rock.githubMilestoneId] = rock;
          rocksView.store(rock);
        });
      };
      
      views.get("tasks").synchronize('change', tasksCallback, tasksCallback, this);

      // Rocks handle change-event handler.
      this.on(views, 'rocks', 'change', async (e) => {
        var rocksView = views.get("rocks");
        let rocksList = await rocksView.toList();
        rocksList.forEach(rock => {
          // NOTE: if this._rockById was updated from within this particle, 
          // it will already updated when called here (but no harm in setting it again).
          this._rockById[rock.githubMilestoneId] = rock;
        });
      });
    }
  }
});
