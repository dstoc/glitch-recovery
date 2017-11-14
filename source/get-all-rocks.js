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
let defaultMilestoneId = "1234567890";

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

        let addedIssues = (e.add || []).map(t => t.rawData);;
        let removedIssues = (e.remove || []).map(t => t.rawData);;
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
        //console.log('TASKS ADDED: ', e.add, '; REMOVED: ', e.remove);
        if (!e.add && !e.remove) {
          // TODO: what is the event if an entity has changed???
          return;
        }
        let addedTasks = (e.add || []).map(t => t.rawData);
        let removedTasks = (e.remove || []).map(t => t.rawData);
        
        var rocksView = views.get("rocks");
        //let rocksList = await rocksView.toList();
        let tasksByRock = {};
        // Initialize map of { rockId => list of task IDs}
        //rocksList.forEach(rock => {
        Object.values(this._rockById).forEach(rock => {
          if (!tasksByRock[rock.githubMilestoneId]) {
            tasksByRock[rock.githubMilestoneId] = {};
          }
          if (rock.githubIssueIds) {
            rock.githubIssueIds.split(',').forEach(taskId => {
              if (!!taskId) {
                tasksByRock[rock.githubMilestoneId][taskId] = true;
              } else {
                console.log('?????? bad task ID ??????');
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

        //rocksList.forEach(rock => {
        Object.values(this._rockById).forEach(rock => {
          // If the updated tasks list for the rock is empty, remove the rock.
          // TODO: or do we want to keep it anyway? mark as resolved?.
          if (Object.keys(tasksByRock[rock.githubMilestoneId]).length == 0) {
            rocksView.remove(rock);
            //console.log('-------- REMOVE ROCK: ', rock.githubMilestoneId, ' (resolved).');
          } else {
            // The list of tasks for this rock changed. Remove it now, and re-add later.
            if (Object.keys(tasksByRock[rock.githubMilestoneId]).join(',') != rock.githubIssueIds) {
              newRockIds.push(rock.githubMilestoneId);
              rocksView.remove(rock);
              //console.log('-------- REMOVE ROCK: ', rock.githubMilestoneId, ' (updated).');
            }
          }
        });
        // Add new rocks (or re-add updated ones that were just removed)
        let Rock = rocksView.entityClass;
        newRockIds.forEach(newRockId => {
          let rock =  new Rock({
            name: `This is "${newRockId}" rock`,
            priority: /*rocksMap[rockId] ||*/ defaultRockPriority,
            githubIssueIds: Object.keys(tasksByRock[newRockId]).join(','),
            githubMilestoneId: newRockId
          });
          //console.log('+++++++ ADDED ROCK: ', newRockId);
          this._rockById[rock.githubMilestoneId] = rock;
          rocksView.store(rock);
        });
      };
      
      views.get("tasks").synchronize('change', tasksCallback, tasksCallback, this);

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
/*
    setViews1(views) {
      //this._taskIds = {};
      // this.on(views, 'tasks', 'change', e => {
      //   // debugger;
      //   // console.log('hello world!!!!!!!!!!!');
      //   var tasksView = views.get("tasks");
      //   tasksView.toList().then(tasks => tasks.forEach(task => {
      //     console.log('######## ', task.githubIssueId, '->', task.priority);
      //     this._taskIds[task.githubIssueId] = task.priority || defaultTaskPriority;
      //   }));
      // });
      
      // TODO(mmandlis): 
      // Use "synchronize" instead of "on":
      // views.get("issues").synchronize(...)

//   on(type, callback, target) {
//     var dataFreeCallback = (d) => callback();
//     this.synchronize(type, dataFreeCallback, dataFreeCallback, target);
//   }

//   synchronize(type, modelCallback, callback, target) {

      
      //views.get("issues").synchronize('change', callback, callback, this);

      
      //this.on(views, 'issues', 'change', 
      let modelCallback = async (e) => {
        console.log('HELLO WORLD!!!!');
      };
      let callback = async (e) => {
//        debugger;
        console.log('>>>>>> CALLBACK!!!!!!!!!!');
        var issuesView = views.get("issues");
        let issuesMap = {};
        let issuesList = await issuesView.toList();

        var tasksView = views.get("tasks");
        let tasksList = await tasksView.toList();

        var rocksView = views.get("rocks");
        let rocksList = await rocksView.toList();

        console.log('>>>> ISSUES: ', issuesList.length, '; tasks = ', tasksList.length, '; rocks = ', rocksList.length);
        issuesList.forEach(issue => {
          issuesMap[issue.url.match(/.*\/([0-9]+)/)[1]] = issue;
        });

        let issuesByRock = {};
        // var tasksView = views.get("tasks");
        // let tasksList = await tasksView.toList();
        let taskPriorities = {};
        let taskIds = {};
        tasksList.forEach(task => {
          taskPriorities[task.githubIssueId] = task.priority || defaultTaskPriority;
          
          // Find the corresponding issue from issues list.
          if (issuesMap[task.githubIssueId]) {
            let issue = issuesMap[task.githubIssueId];
            let issueMilestoneId = issue.milestone ? issue.milestone.match(/.*\/([0-9]+)/)[1] : '1234567890';
            if (issue.title != task.name || issueMilestoneId != task.githubMilestoneId) {
              //console.log('--------- REMOVE TASK: ', task.githubIssueId);
              tasksView.remove(task);
              return;
            }
          }
          taskIds[task.githubIssueId] = true;

          // Add the task to issues by rock map
          let rockId = task.githubMilestoneId || '1234567890';
          if (!issuesByRock[rockId]) {
            issuesByRock[rockId] = [];
          }
          issuesByRock[rockId].push(task.githubIssueId);
        });

        let Task = tasksView.entityClass;
        console.log('>>>>> ISSUES-MAP KEYS: ', Object.keys(issuesMap).length, '(', Object.keys(issuesMap).join(':'), ')');
        Object.keys(issuesMap).forEach(issueId => {
          // This is a new issue, or an updated issues that was removed from tasks view.
          if (!taskIds[issueId]) { // && !this._taskIds[issueId]) {
            //console.log('?????????', issueId, '->', this._taskIds[issueId]);
            let issue = issuesMap[issueId];

            let task = new Task({
              name: issue.title,
              githubMilestoneId: issue.milestone ? issue.milestone.match(/.*\/([0-9]+)/)[1] : '1234567890',
              priority: taskPriorities[issueId] || defaultTaskPriority,
              githubIssueId: issueId
            });
            //console.log('>>>>>> NEW TASK: ', issueId);
            tasksView.store(task);

            // Add the task to issues by rock map
            let rockId = task.githubMilestoneId || '1234567890';
            if (!issuesByRock[rockId]) {
              issuesByRock[rockId] = [];
            }
            issuesByRock[rockId].push(task.githubIssueId);
          }
        });
        //tasksList = await tasksView.toList();  // for debugging ONLY.


        // var rocksView = views.get("rocks");
        // let rocksList = await rocksView.toList();
        let rocksMap = {};
        rocksList.forEach(rock => {
          rocksMap[rock.githubMilestoneId] = rock.priority;
        });
        console.log('>>>> ROCKS LIST HAS ROCKS: ', rocksList.length);
        // console.log('>>>> ROCK MAP HAS THE FOLLOWING IDS: ', Object.keys(rocksMap).join(', '));
        console.log('>>>> ISSUES BY ROCK HAS THE FOLLOWING ROCK IDS: ', Object.keys(issuesByRock).join(', '));

        
        let Rock = rocksView.entityClass;
        Object.keys(issuesByRock).forEach(rockId => {
          if (!rocksMap[rockId]) {
            let rock = new Rock({
              name: rockId != '1234567890' ? `This is rock: ${rockId}` : 'other',  // TODO: need to fetch milestone name
              priority: rocksMap[rockId] || defaultRockPriority,
              githubIssueIds: issuesByRock[rockId].join(', '),
              githubMilestoneId: rockId
            });
            console.log('++++++++++++++++ ADDING ROCK: ', rockId, '(', rock.githubMilestoneId, ')');
            if (rockId == 0 || rockId == '0') {
              console.log('test');
            }
            rocksView.store(rock);
          }
          // TODO: Update rocks, if changed
        });

//         rocksList = await rocksView.toList();  /// for debugging ONLY.
//         console.log('>>>> ROCKS LIST HAS ROCKS: ', rocksList.length);
//         //// debug
//         let debugRocksMap = {};
//         rocksList.forEach(rock => {
//           debugRocksMap[rock.githubMilestoneId] = rock.priority;
//         });
//         console.log('>>>> DEBUGGGGGG ROCK MAP HAS THE FOLLOWING IDS: ', Object.keys(debugRocksMap).join(','));

//         //// END DEBUG

//         console.log('==============================================');
      }; //);
      
      //this.on(views, 'issues', 'change', callback);
      views.get("issues").synchronize('change', modelCallback, callback, this);
    } */
  }
});
