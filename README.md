# doxxy
Docs platform instead of Notion. Publicly available at a url but requires a password.

## Features
- Optional password gate. If password provided in .env, then when deployed, routes all traffic through a password page, not exposing any of the docs unless authenticated. Store authentication only for the session, compare it with a hash of the password, can be done locally on client.
- Uses Markdown or MDX.
- Allows using collapsibles, callouts, links, and other things that Notion offers. Basically Notion when it comes to features around syntax and modules.
- Deployable to Google Cloud.
- Allows even non-technical users to make pages in a CMS with a WYSIWYG editor. CMS should be open-source, headless (Payload?).
- Has nested pages structure, hierarchical navigation, etc. like Notion
- Has good search with typo tolerance
