# Backend API patch for the existing VisitorManagementSystem

Your uploaded Django project is currently server-rendered: its URLs return Django HTML templates, not JSON APIs.
The React frontend in this package expects the API routes in this folder.

## Apply

1. Install the packages in `requirements-api.txt`.
2. Copy `api/` into the Django project root.
3. Add `api` to `INSTALLED_APPS`.
4. Add the CORS + REST settings shown in `settings_additions.txt`.
5. Add `path("api/", include("api.urls"))` to `config/urls.py`.
6. Run `python manage.py migrate`.
7. Run the Django server.
8. In React, copy `.env.example` to `.env`.

The existing Django templates/routes can remain; this API layer is additive.
