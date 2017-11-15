"use strict";

defineParticle(({Particle}) => {
  return class GitHubIssues extends Particle {
    constructor() {
      super();
    }
    async setViews(views) { 
      this._version = 0;
      this._issues = views.get('issues');
      this._model = null;
      this._issues.toList().then(issues => this._issuesModel(issues));
      this._issues.on('change', e => this._issuesChange(e), this);
      // TODO: Use synchronize
      //this._issues.synchronize('change', e => this._issuesModel(e), e => this._issuesChange(e), this);
      // TODO: fetch the corresponding repo.
      // this._repo = views.get('repo');
      // this._auth = views.get('auth');
    }
    _issuesModel(issues) {
      this._model = issues;
      // TODO: This shouldn't be necessary.
      this._fetch(1);
    }
    async _issuesChange(e) {
      // TODO: none of this should be necessary :(
      this._version++;
      let version = this._version;
      let model = await this._issues.toList();
      if (version == this._version) {
        model.sort((a, b) => a.url.localeCompare(b.url));
        let last = null;
        for (let item of model) {
          if (last) {
            if (item.url == last.url) {
              this._issues.remove(item);
            }
          }
          last = item;
        }
      }
    }
    async _fetch(page) {
      // TODO: gate fetch on etag and updated.
      let headers = new Headers();
      let etag = null;
      if (false && page == 1 && etag) {
        headers.set('If-None-Match', etag);
        headers.set('Authorization', 'token [REDACTED]');
      }
      let params = `?page=${page}`;        
      let response = await fetch(`https://api.github.com/repos/polymerlabs/arcs/issues${params}`, {headers});
      if (response.status == 304) {
        // assert(page == 1)
        return;
      }
      if (response.status != 200) {
        console.warn(console.status);
        return;
      }
      if (page == 1) {
        etag = response.headers.get('etag');
      }
      let json = await response.json();
      let issues = json.map(item => {
        let result = {
          title: item.title,
          updatedAt: item.updated_at,
          url: item.url,
          labels: item.labels.map(l => l.name).join(', '),
          assignees: item.assignees.map(a => a.login).join(', '),
          state: item.state,
        };
        if (item.milestone) {
          result.milestone = item.milestone.url;
        }
        return result;
      });
      console.log(page);
      for (let newIssue of issues) {
        let issue = this._model.find(issue => issue.url == newIssue.url);
        // TODO: don't be n^2.        
        if (!issue || issue.updatedAt != newIssue.updatedAt) {
          //console.log(this._model.length, issue && ([issue.updatedAt, newIssue.updatedAt]));
          issue && this._issues.remove(issue);

          //if (newIssue.url.endsWith('499') || newIssue.url.endsWith('455') || newIssue.url.endsWith('487')) {
            //console.log('>>>>>', newIssue.url);
            this._issues.store(new this._issues.entityClass(newIssue));
          //}
        }
      }
      if (issues.length) {
        await this._fetch(page + 1)
      }
    }
  }
});