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
