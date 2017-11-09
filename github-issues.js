"use strict";

defineParticle(({Particle}) => {
  return class GitHubIssues extends Particle {
    constructor() {
      this._etag = null;
      this._updated = null;
    }
    setViews(views) { 
      this._issues = views.get('issues');
      
      // this._repo = views.get('repo');
      // this._auth = views.get('auth');
    }
    _issuesUpdated(issueList) {
      
    }
  }
});