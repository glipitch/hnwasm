# HnWasm

Hacker News reader in .NET 10 Blazor WebAssembly with themes, swipe on mobile, no dependencies.

https://glipitch.github.io/hnwasm

The page declares `https://glipitch.github.io/hnwasm/` as its canonical address. The published `sitemap.xml` lists that page for Search Console submission. A `robots.txt` under `/hnwasm/` would have no effect; crawling rules belong at the GitHub Pages host root. The absent host-level file currently permits crawling.

The initial HTML includes a readable description and a script-free link to Hacker News. Blazor replaces that introduction when the reader starts; the page remains readable if JavaScript or WebAssembly is unavailable.
