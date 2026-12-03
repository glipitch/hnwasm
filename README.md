# HnWasm

Hacker News reader in .NET 10 Blazor WebAssembly with themes, swipe on mobile, no dependencies.

https://glipitch.github.io/hnwasm

The page declares `https://glipitch.github.io/hnwasm/` as its canonical address. The published `sitemap.xml` lists that page for Search Console submission. A `robots.txt` under `/hnwasm/` would have no effect; crawling rules belong at the GitHub Pages host root. The absent host-level file currently permits crawling.

The GitHub Pages build renders the current public top stories into the initial HTML, using the same Hacker News feed as the reader. The links remain usable without JavaScript, and Blazor replaces them with the interactive reader. No introductory or loading text is added. Feed requests are bounded and retried; an unusable feed fails the build rather than publishing an empty page. Test the renderer with `node --test scripts/search-snapshot.test.mjs`. Check indexing warnings separately in Search Console.
