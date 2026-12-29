# The model under the pointer

The built-in GLB fixture contains two meshes for U1 on pcb1. The extra Circuit JSON in [the harness](evidence/identity.tsx) describes a different revision with R9 at pcb1 and an unrelated J8. The hover label already says U1. Before this change, the menu and schematic callback pointed to R9, and the hidden list contained J8. On the patched revision all three actions agree with the rendered scene.

| Original | Patched |
| --- | --- |
| ![Original menu](evidence/before-url-menu.png) | ![Patched menu](evidence/after-url-menu.png) |
| ![Original isolation](evidence/before-url-isolate.png) | ![Patched isolation](evidence/after-url-isolate.png) |

[Test inputs and observed results](evidence/) include the URL and byte-buffer variants and a control with no Circuit JSON. Each run checks hover text, the context menu, the actual schematic callback, visible scene objects, the hidden menu and restore. The structured observations were identical across two local runs for each revision. The JSON control is illustrative and deliberately stale. No project asset is downloaded by the test harness.

## Local reproduction

Use a fresh directory containing this branch's evidence folder. Install Node.js, Bun and Playwright's Chromium. The local runs used Bun 1.4.2, Vite 7.3.8, Playwright 1.58.2 and Chromium 145.0.7632.6. The project does not commit a dependency lockfile at these revisions. Dependency resolution and rendering vary by platform.

~~~sh
git clone https://github.com/tscircuit/3d-viewer.git baseline
git -C baseline switch --detach 971e671f169929ce0447e35d7b45e3dd12c3739c
git clone https://github.com/ZiJW/3d-viewer.git 3d-viewer
git -C 3d-viewer switch --detach 17e1d63529b5fe5db564826f371c867dcd7d646a
(cd 3d-viewer && bun install --ignore-scripts && ./node_modules/.bin/playwright install chromium --only-shell)
ln -s ../3d-viewer/node_modules baseline/node_modules
ln -s ../3d-viewer/node_modules evidence/node_modules
mkdir -p captures
(cd baseline && SNAPSHOT=before node ../evidence/browser.mjs)
(cd 3d-viewer && SNAPSHOT=after node ../evidence/browser.mjs)
~~~

The runner injects a fixture at runtime through Vite on 127.0.0.1 port 5197. It supplies the repository's existing GLB file to the page and exercises the real viewer. The copy here checks the run label and writes new captures to a separate folder so the saved images survive replays. The SHA-256 of the original GLB is 8eac9e1ab4f7eee2202ca3ed9fe5709da94ece9504d762035f8bc78d68e7635b.
