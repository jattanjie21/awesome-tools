# Add a tool

Thanks for helping! There are two ways to do it.

## The easy way: fill in a form

[Open the form](https://github.com/jattanjie21/awesome-tools/issues/new?template=add-tool.yml), answer a few questions and submit. A pull request is made for you.

## The Git way: add one file

Create `tools/your-tool.yml`. You can do this [right on GitHub](https://github.com/jattanjie21/awesome-tools/new/main/tools).

```yaml
name: Your Tool
url: https://example.com
description: One or two plain sentences on what it does.
category: Developer APIs
pricing: free
open_source: true
no_signup: true
```

| Field | What to put |
|-------|-------------|
| `name` | The tool's name |
| `url` | Its own page, without tracking or affiliate codes |
| `description` | Under 160 characters is best, 400 is the limit. Links and `code` work. |
| `category` | One from [categories.yml](categories.yml), spelled the same way |
| `pricing` | `free`, `freemium` (has a free tier) or `paid` |
| `open_source` | `true` or `false` |
| `no_signup` | Optional. `true` if it works without an account. |

Don't edit the README tables. They update themselves after your change is merged.

## What gets accepted

- Tools that are maintained and solve a real problem
- Tools that are free or have a generous free tier
- Tools you have used yourself
- Your own tool is welcome. Please say that you made it.
- No affiliate links or sponsored entries

## Report a problem

Found a dead link or something out of date? [Open an issue](https://github.com/jattanjie21/awesome-tools/issues/new), or edit the tool's file and send a pull request.

## Run the website on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```bash
npm install
npm run dev      # then open http://localhost:4321/awesome-tools/
npm run check    # checks every file in tools/
npm run links    # checks every link
```
