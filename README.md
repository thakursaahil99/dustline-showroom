# DUSTLINE: car and bike showroom

Static site, no build step. The 3D pages need a local server (they do not work by double-clicking the file):

    start-local.bat   (double-click)  or  npx serve .

or use the VS Code "Live Server" extension.

- Brand, contact details, vehicles, specs and photo credits: js/data.js
- Page titles and descriptions also contain the brand name: edit them in each .html file
- The booking form (js/contact.js) does not send anything yet. Connect it to a backend before launch.
- Photos are Creative Commons and need the attribution shown on credits.html.
- 3D models (assets/models/real) are Creative Commons models from Sketchfab, via the Objaverse dataset. Licences are as listed there; the attribution on credits.html is required. "lite" holds lighter copies for pages with many vehicles.
- Vehicle specs have not been checked against the makers. Verify them before launch.
