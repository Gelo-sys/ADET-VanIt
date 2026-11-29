/* VanIt admin menu (the dropdown behind the yellow button in the header).

   The menu used to be copied into every admin page. Now it lives here only,
   so a new menu item is added in ONE place.

   How to use it on an admin page:
     1. Put this where the menu should appear (inside <header class="header">):
          <div class="dropdown menu-dropdown" data-admin-menu></div>
     2. Add <script src="admin-menu.js"></script> just before </body>,
        after the Bootstrap script.

   The item for the page you are on is marked automatically (darker outline).
   The look is in style.css (.menu-btn, .menu-panel, .menu-item). */

(function () {
    // Menu items, in the same order as the Figma "2 Menu" frame
    var items = [
        { href: "create-account.html",  icon: "bi-person-circle",      label: "Create Account" },
        { href: "boarding-vans.html",   icon: "bi-truck-front-fill",   label: "Boarding Van" },
        { href: "register-van.html",    icon: "bi-pencil-square",      label: "Register a Van" },
        { href: "registered-vans.html", icon: "bi-card-list",          label: "View Registered Vans" },
        { href: "live-map.html",        icon: "bi-geo-alt-fill",       label: "Open Live Van Map" },
        { href: "export-history.html",  icon: "bi-box-arrow-up-right", label: "Export Report History" }
    ];

    // File name of the page we are on, e.g. "register-van.html"
    var currentPage = window.location.pathname.split("/").pop();

    var html =
        '<button class="menu-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Open menu">' +
            '<img src="images/nav-menu-btn.png" alt="" class="menu-icon">' +
        '</button>' +
        '<ul class="dropdown-menu dropdown-menu-end menu-panel">';

    items.forEach(function (item) {
        var current = item.href === currentPage ? ' aria-current="page"' : '';
        html +=
            '<li><a class="menu-item" href="' + item.href + '"' + current + '>' +
                '<i class="bi ' + item.icon + '"></i>' + item.label +
            '</a></li>';
    });

    html += '</ul>';

    document.querySelectorAll("[data-admin-menu]").forEach(function (slot) {
        slot.innerHTML = html;
    });
})();
