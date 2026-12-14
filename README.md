# Foundry Fastening: project website

Course project site for MECHENG 206A (UC Berkeley, Fall 2026), Team 31:
vision-guided screw driving on a Standard Bots RO1 arm.

Live: https://marinperez.github.io/foundry-fastening-site/
Code: https://github.com/marinperez/foundry-fastening-public

## Running it locally

```
npm install
npm run dev
```

React + Vite + Tailwind CSS v4 + Framer Motion. `base` is `./` and navigation
is anchor-based, so the site works from a subpath.

## Deploying

Pushing to `main` builds and deploys through `.github/workflows/deploy.yml`.
In the repository settings, Pages must be set to **GitHub Actions** as its
source.

## Team photos

Drop a 4:5 JPG into `public/img/team/` named `zora.jpg`, `saar.jpg`,
`clara.jpg`, `michelle.jpg` or `marin.jpg`. The tile picks it up on the next
build; anyone without a file keeps the lettered placeholder. No code change.

## Videos

`public/videos/` holds the run footage (about 19 MB). Each `.mp4` has a `.jpg`
of the same name as its poster frame.
