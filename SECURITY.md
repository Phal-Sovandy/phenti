# Security

Only the newest version on `main` is supported.

Please do not open a public issue for a security problem. Send a [private report](https://github.com/Phal-Sovandy/phenti/security/advisories/new) with
what you found, how to repeat it, and what it could lead to. This is a hobby project, so an answer may take a week or
two.

PhenTi has no accounts or cookies. It keeps saved places in the visitor's browser and loads photos from Wikimedia
Commons. The only backend is `worker/`, which stores suggestions; its README lists what protects it.
The headers in `vercel.json` allow scripts, photos and connections only from the services that the site uses, and stop
other sites from showing it in a frame. A new outside service has to be added there.
