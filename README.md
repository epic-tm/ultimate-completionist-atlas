# Ultimate Completionist • Origin

![Chart preview](preview.jpg)

## Open privately

1. On GitHub desktop or mobile web, choose **Code → Codespaces → Create codespace on main** once. Check your included usage first. Codespaces compute and storage can incur charges.
2. Keep port **4173** private. Open its forwarded URL from the Ports tab in a new browser tab, signed in as the owner. If it did not start, run `node server.mjs` in the Codespace terminal.
3. On other devices resume **that same Codespace** from [your codespaces](https://github.com/codespaces). Bookmark its private port URL. Reload after switching devices. A stopped Codespace must be resumed.

The private port is the sign-in boundary. Never change it to public or organisation access. The app has no separate password. Do not deploy the public folder to Pages. For offline desktop use run Node 22 with `node server.mjs` from the repository folder and visit http://localhost:4173. A local checkout has its own separate save.

## Progress

**Epic → Download backup** exports the current progress. Back up regularly, especially before deleting a Codespace. The server stores .state/progress.json on disk and excludes it from Git. Deleting the Codespace, including automatic retention cleanup, deletes its save. Restore a JSON backup from Epic. Stale writes are rejected. Reload to see edits from another device.

## Chart

* **Origin** keeps the original 500 mission descriptions from epic-tm/ultimate_completionist. They are historical challenges, not training instructions. No previous browser completions are assumed. Choose a world, a tier and a numbered node. Select the planet again for junction progress. Drag to pan, scroll or use + and − to zoom. Escape steps out.
* **The Box** is the current edition. Resolve drafts, add your own challenges, set aside unsuitable goals and earn each selected core achievement to unlock The One Who Remained Human. No fixed total.
* **Skill audit** reviews 122 candidates in small batches. Suggestions are provisional. Skill decisions are independent of achievements.

## Share progress

Keep 4173 private, always. Only the separate visitor port 4174 is intended for sharing. It starts with the same server. Preview it privately first. If you choose to share it, change **only 4174** to Public in the Codespaces Ports tab and copy its forwarded URL. Anyone with that link can see the archive, completion statuses and the names and requirements of all Core and Earned goals. Review those descriptions before sharing. Refresh to see changes. Drafts, set-aside goals, completion dates and skill audit decisions stay private. The link needs the Codespace running. For an existing checkout, pull main and restart the server, then forward 4174 if missing.
