"use strict";

defineParticle(({Particle}) => {
  return class GitHubIssues extends Particle {
    constructor() {
      super();
      this._etag = null;
      this._updated = null;
    }
    async setViews(views) { 
      this._issues = views.get('issues');
      let issues = await this._issues.toList();
      this._issuesModel(issues);
      
      // TODO: Use synchronize
      this._issues.synchronize('change', e => this._issuesModel(e), e => this._issuesChange(e), this);
      // this._repo = views.get('repo');
      // this._auth = views.get('auth');
    }
    _issuesModel(issues) {
      
    }
    _issuesChange(e) {
      
    }
  }
});