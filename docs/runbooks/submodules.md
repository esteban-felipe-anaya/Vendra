# Runbook — wiring the submodules

The build scaffolds `backend/`, `web/`, `admin/`, `mobile/` as **independent local git repos**
(each with its own initial commit and README). It does **not** create remotes or push — that's the
human's job. This runbook converts them into proper submodules of the main repo.

## 1. Set your git identity (once)

This repo ships without an author name on purpose. Set yours before committing/pushing:

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"
```

## 1b. Create the local commits

Run the bootstrap script — it initializes each component as its own repo and makes a clean initial
commit **using your identity** (it aborts if `user.name` is unset, so no tool/AI name can leak in):

```bash
bash scripts/git-bootstrap.sh
```

## 2. Create four empty remotes

Create empty repos on your host (GitHub/GitLab), e.g.:
`vendra`, `vendra-backend`, `vendra-web`, `vendra-admin`, `vendra-mobile`.

## 3. Push each component repo

```bash
for c in backend web admin mobile; do
  ( cd "$c" \
    && git branch -M main \
    && git remote add origin "git@github.com:<you>/vendra-$c.git" \
    && git push -u origin main )
done
```

## 4. Register them as submodules in the main repo

Because the directories already exist as git repos, deregister-then-add so `.gitmodules` records the
real remote and `git` stores the gitlink:

```bash
# from the main repo root
for c in backend web admin mobile; do
  git rm -r --cached "$c" 2>/dev/null || true
  rm -rf ".git/modules/$c"
  git submodule add --force "git@github.com:<you>/vendra-$c.git" "$c"
done
git commit -m "chore: wire web/admin/backend/mobile as submodules"
git remote add origin "git@github.com:<you>/vendra.git"
git push -u origin main
```

## 5. Verify

```bash
git submodule status                 # one line per submodule, commit pinned
git clone --recurse-submodules <main-remote> /tmp/vendra-check
```

`.gitmodules` in the main repo is pre-seeded with placeholder URLs — `git submodule add` above
overwrites them with your real remotes.
