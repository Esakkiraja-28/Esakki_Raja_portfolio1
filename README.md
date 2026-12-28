<div align="center">
    <h1>Portfolio Preview</h1>
   <img width=100% src="https://raw.githubusercontent.com/Esakkiraja-28/Esakki_Raja_portfolio1/main/public/preview.png"/>
</div>

## Verify portfolio links locally

Run these commands to check the production build, case-study routes, resume and certificate assets. No network requests are made by the check.

```sh
npm run build
npm run test:links
```
## Automatically publish a GitHub project card

1. Create a **public, nonempty repository** owned by Esakkiraja-28 and push your project.
2. On that repository, edit the **About** section and add the exact topic `portfolio`. Add a description and optional HTTPS website in the same section.
3. Refresh the portfolio. A new card links to GitHub and shows the primary language, description and an optional website; the three existing curated cards and case studies are preserved.

No token, deployment or repository change is needed after tagging. GitHub responses may be cached for about one minute; refresh after that. The public API is rate-limited, so the website keeps its curated cards if discovery is temporarily unavailable. Untagged, private, empty and forked repositories are excluded; a previously loaded public card disappears after a successful refresh if its topic or public visibility is removed.

Test discovery without creating or modifying any real repositories:

```sh
npm run test:projects
```

## Browser smoke tests

The isolated Playwright suite tests the built site on loopback without contacting
production services or real GitHub repositories. It covers the hanging ID card
(WebGL fallback, failed 3D download and real 3D where supported), About on mobile,
the PDF resume download, and opted-in/mocked-failure GitHub project cards.

```sh
npm ci
npm ci --prefix tests/browser
npm --prefix tests/browser exec -- playwright install chromium
npm run build
npm run test:browser
```

On Windows, to use an existing Microsoft Edge installation instead of downloading a
browser, set `$env:PORTFOLIO_BROWSER = "msedge"` before the last command.
GitHub Actions runs these checks and the existing link/API unit tests on main
pushes and pull requests; it uses read-only permissions and no secrets.
